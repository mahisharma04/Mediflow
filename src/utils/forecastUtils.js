import { mean, linearRegression } from './mathUtils';
import { addDaysToDate, formatDate } from './dateUtils';

export const forecastDemand = (history, days) => {
  if (!history || history.length < 30) return [];

  const historyValues = history.map(h => h.units);
  const last30Days = historyValues.slice(-30);
  const movingAverage = mean(last30Days);

  // Linear trend based on last 60 days
  const last60Days = history.slice(-60);
  const points = last60Days.map((h, index) => ({ x: index, y: h.units }));
  const { slope } = linearRegression(points);

  const forecast = [];
  const lastDate = history[history.length - 1].date;

  for (let i = 1; i <= days; i++) {
    const projectedDate = addDaysToDate(lastDate, i);
    // Simple projection: movingAverage + slope * dayIndex
    // Ensure it doesn't go below 0
    let projected = Math.max(0, movingAverage + slope * i);
    
    forecast.push({
      date: formatDate(projectedDate, 'yyyy-MM-dd'),
      projected: Math.round(projected),
      upper: Math.round(projected * 1.25),
      lower: Math.round(projected * 0.75)
    });
  }

  return forecast;
};

export const calculateReorderPoint = (history, leadTimeDays = 7) => {
  if (!history || history.length < 30) return { reorderPoint: 0, safetyStock: 0, averageDailyUsage: 0, suggestedOrderQty: 0 };

  const last30Days = history.slice(-30).map(h => h.units);
  const averageDailyUsage = mean(last30Days);
  
  // Safety stock = averageDailyUsage * leadTimeDays * 1.5
  const safetyStock = Math.round(averageDailyUsage * leadTimeDays * 1.5);
  
  // Reorder point = (averageDailyUsage * leadTimeDays) + safetyStock
  const reorderPoint = Math.round((averageDailyUsage * leadTimeDays) + safetyStock);
  
  // Suggested order = 30-day supply
  const suggestedOrderQty = Math.round(averageDailyUsage * 30);

  return { reorderPoint, safetyStock, averageDailyUsage, suggestedOrderQty };
};

export const getDaysUntilStockout = (currentQuantity, history) => {
  if (!history || history.length < 14) return Infinity;

  const last14Days = history.slice(-14).map(h => h.units);
  const averageDailyUsage = mean(last14Days);

  if (averageDailyUsage === 0) return Infinity;
  return Math.floor(currentQuantity / averageDailyUsage);
};
