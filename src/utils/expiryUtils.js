import { getDaysUntilStockout } from './forecastUtils';
import { daysBetween, addDaysToDate } from './dateUtils';
import { startOfToday } from 'date-fns';

export const getWasteRiskScore = (medicine, avgDailyUsage) => {
  if (!avgDailyUsage || avgDailyUsage === 0) return "LOW";
  
  const projectedConsumeDays = Math.floor(medicine.quantity / avgDailyUsage);
  const expiryDays = daysBetween(startOfToday(), medicine.expiry);
  
  if (projectedConsumeDays > expiryDays) return "HIGH";
  if (projectedConsumeDays > expiryDays - 30) return "MEDIUM";
  return "LOW";
};

export const generateCascadePlan = (medicines, dispensingHistory) => {
  const today = startOfToday();
  const filtered = medicines.filter(m => daysBetween(today, m.expiry) <= 180);
  const sorted = [...filtered].sort((a, b) => new Date(a.expiry) - new Date(b.expiry));
  
  const plan = sorted.map(medicine => {
    const history = dispensingHistory.find(h => h.medicineId === medicine.id)?.history || [];
    const last30Days = history.slice(-30).map(h => h.units);
    const avgDailyUsage = last30Days.reduce((a, b) => a + b, 0) / (last30Days.length || 1);
    
    const consumeBy = addDaysToDate(medicine.expiry, -7);
    const daysUntilConsume = daysBetween(today, consumeBy);
    const dailyDispenseTarget = Math.ceil(medicine.quantity / Math.max(1, daysUntilConsume));
    const risk = getWasteRiskScore(medicine, avgDailyUsage);
    
    return {
      ...medicine,
      dailyUsageRate: avgDailyUsage,
      consumeBy,
      startDispensingFrom: today,
      endDispensingBy: consumeBy,
      dailyDispenseTarget,
      risk
    };
  });

  const totalWasteRisk = plan.filter(p => p.risk === "HIGH").length;
  
  // Group by category
  const categories = [...new Set(plan.map(p => p.category))];
  const groupedPlan = categories.map(cat => ({
    category: cat,
    medicines: plan.filter(p => p.category === cat),
    totalRiskValue: plan.filter(p => p.category === cat && p.risk === "HIGH")
      .reduce((acc, m) => acc + (m.quantity * m.price), 0)
  }));

  return { plan: groupedPlan, totalWasteRisk, rawPlan: plan };
};
