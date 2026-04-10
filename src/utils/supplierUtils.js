import { stdDev, mean, seededRandom } from './mathUtils';
import { daysBetween } from './dateUtils';
import { startOfToday } from 'date-fns';

export const computeSupplierScores = (medicines, activityLog = []) => {
  const suppliers = [...new Set(medicines.map(m => m.supplier))];
  
  const results = suppliers.map(supplierName => {
    const supplierMedicines = medicines.filter(m => m.supplier === supplierName);
    const totalCount = supplierMedicines.length;
    
    const stockoutCount = supplierMedicines.filter(m => m.status === "Out of Stock").length;
    const lowStockCount = supplierMedicines.filter(m => m.status === "Low Stock").length;
    const inStockCount = supplierMedicines.filter(m => m.status === "In Stock").length;
    
    const stockoutRate = (stockoutCount / totalCount) * 100;
    const lowStockRate = (lowStockCount / totalCount) * 100;
    
    const avgExpiryBuffer = supplierMedicines.reduce((acc, m) => acc + daysBetween(startOfToday(), m.expiry), 0) / totalCount;
    
    // Price consistency (stdDev / mean * 100)
    const prices = supplierMedicines.map(m => m.price);
    const m = mean(prices);
    const sd = stdDev(prices);
    const priceConsistency = m > 0 ? (sd / m * 100) : 0;
    
    const categories = [...new Set(supplierMedicines.map(m => m.category))];
    const portfolioDiversity = categories.length;
    
    const totalPortfolioValue = supplierMedicines.reduce((acc, m) => acc + (m.quantity * m.price), 0);
    
    // Overall score (0-100)
    let score = 100;
    score -= Math.min(40, stockoutRate * 2);
    score -= Math.min(15, lowStockRate * 0.5);
    score -= Math.max(0, (30 - avgExpiryBuffer / 10)); // Penalize short expiry buffers
    score += Math.min(10, portfolioDiversity * 2); // Bonus for diversity
    score += Math.max(0, 10 - priceConsistency / 5); // Bonus for price consistency
    
    score = Math.max(0, Math.min(100, score));
    
    const getGrade = (s) => {
      if (s >= 90) return "A";
      if (s >= 75) return "B";
      if (s >= 60) return "C";
      if (s >= 45) return "D";
      return "F";
    };
    
    // Trend (simulated for now)
    const random = seededRandom(supplierName);
    const trend = random() > 0.5 ? "up" : "down";

    return {
      name: supplierName,
      medicinesCount: totalCount,
      stockoutCount,
      lowStockCount,
      inStockCount,
      stockoutRate,
      lowStockRate,
      avgExpiryBuffer,
      priceConsistency,
      portfolioDiversity,
      totalPortfolioValue,
      score: Math.round(score),
      grade: getGrade(score),
      categoriesSupplied: categories,
      trend
    };
  });
  
  return results;
};
