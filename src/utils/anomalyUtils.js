import { mean, stdDev } from './mathUtils';

export const detectAnomalies = (medicines, dispensingHistory) => {
  const anomalies = [];
  
  medicines.forEach(medicine => {
    const history = dispensingHistory.find(h => h.medicineId === medicine.id)?.history || [];
    
    // DETECTOR 1 — Rapid Stock Decline
    if (history.length >= 30) {
      const last7DaysUnits = history.slice(-7).reduce((acc, h) => acc + h.units, 0);
      const last30DaysUnits = history.slice(-30).reduce((acc, h) => acc + h.units, 0);
      const velocity7d = last7DaysUnits / 7;
      const velocity30d = last30DaysUnits / 30;
      
      if (velocity30d > 0 && velocity7d > velocity30d * 2.0) {
        const ratio = (velocity7d / velocity30d).toFixed(1);
        anomalies.push({
          medicineId: medicine.id,
          medicineName: medicine.name,
          type: "rapid_decline",
          severity: ratio > 3.0 ? "HIGH" : "MEDIUM",
          message: `${medicine.name} is being consumed ${ratio}x faster than its 30-day average`,
          evidence: {
            "7-day velocity": `${velocity7d.toFixed(1)}/day`,
            "30-day avg": `${velocity30d.toFixed(1)}/day`,
            "Ratio": `${ratio}x`
          }
        });
      }
    }
    
    // DETECTOR 2 — Dead Stock
    if (history.length >= 30) {
      const last30DaysUnits = history.slice(-30).reduce((acc, h) => acc + h.units, 0);
      if (last30DaysUnits === 0 && medicine.quantity > 200) {
        anomalies.push({
          medicineId: medicine.id,
          medicineName: medicine.name,
          type: "dead_stock",
          severity: "MEDIUM",
          message: `${medicine.name} has not been dispensed in 30 days with ${medicine.quantity} units sitting idle`,
          riskValue: medicine.quantity * medicine.price,
          evidence: {
            "Units idle": medicine.quantity,
            "Potential waste": `$${(medicine.quantity * medicine.price).toLocaleString()}`
          }
        });
      }
    }
    
    // DETECTOR 5 — Expiry-Stock Mismatch
    const daysToExpiry = Math.floor((new Date(medicine.expiry) - new Date()) / (1000 * 60 * 60 * 24));
    if (medicine.quantity > 500 && daysToExpiry < 60) {
      anomalies.push({
        medicineId: medicine.id,
        medicineName: medicine.name,
        type: "expiry_mismatch",
        severity: "HIGH",
        message: `${medicine.name} has ${medicine.quantity} units but expires in ${daysToExpiry} days — waste risk $${(medicine.quantity * medicine.price).toLocaleString()}`,
        wasteValue: medicine.quantity * medicine.price,
        evidence: {
          "Quantity": medicine.quantity,
          "Days left": daysToExpiry,
          "Waste risk": `$${(medicine.quantity * medicine.price).toLocaleString()}`
        }
      });
    }
  });
  
  // DETECTOR 3 — Price Outlier
  const categories = [...new Set(medicines.map(m => m.category))];
  categories.forEach(category => {
    const categoryMedicines = medicines.filter(m => m.category === category);
    if (categoryMedicines.length >= 3) {
      const prices = categoryMedicines.map(m => m.price);
      const avgPrice = mean(prices);
      const sdPrice = stdDev(prices);
      
      categoryMedicines.forEach(medicine => {
        if (sdPrice > 0) {
          const zScore = (medicine.price - avgPrice) / sdPrice;
          if (Math.abs(zScore) > 2.0) {
            const direction = zScore > 0 ? "above" : "below";
            const percent = Math.abs(Math.round(((medicine.price - avgPrice) / avgPrice) * 100));
            anomalies.push({
              medicineId: medicine.id,
              medicineName: medicine.name,
              type: "price_outlier",
              severity: Math.abs(zScore) > 2.5 ? "MEDIUM" : "LOW",
              message: `${medicine.name} is priced ${direction} ${percent}% from the ${category} category average`,
              evidence: {
                "Price": `$${medicine.price}`,
                "Category avg": `$${avgPrice.toFixed(2)}`,
                "z-score": zScore.toFixed(2)
              }
            });
          }
        }
      });
    }
  });
  
  // DETECTOR 4 — Imminent Multi-Stockout
  categories.forEach(category => {
    const lowStockInCategory = medicines.filter(m => m.category === category && (m.status === "Low Stock" || m.status === "Out of Stock"));
    if (lowStockInCategory.length >= 3) {
      anomalies.push({
        type: "category_stockout_risk",
        severity: "HIGH",
        message: `${category} category has ${lowStockInCategory.length} medicines at low/out of stock — coverage risk`,
        affectedMedicines: lowStockInCategory.map(m => m.name),
        evidence: {
          "Category": category,
          "Affected count": lowStockInCategory.length
        }
      });
    }
  });

  const highCount = anomalies.filter(a => a.severity === "HIGH").length;
  const mediumCount = anomalies.filter(a => a.severity === "MEDIUM").length;
  const lowCount = anomalies.filter(a => a.severity === "LOW").length;
  
  const anomalyScore = Math.max(0, 100 - (highCount * 15 + mediumCount * 8 + lowCount * 4));

  return {
    anomalies,
    summary: {
      total: anomalies.length,
      high: highCount,
      medium: mediumCount,
      low: lowCount,
      rapidDecline: anomalies.filter(a => a.type === "rapid_decline").length,
      deadStock: anomalies.filter(a => a.type === "dead_stock").length,
      priceOutlier: anomalies.filter(a => a.type === "price_outlier").length,
      categoryRisk: anomalies.filter(a => a.type === "category_stockout_risk").length,
      expiryMismatch: anomalies.filter(a => a.type === "expiry_mismatch").length,
    },
    anomalyScore
  };
};
