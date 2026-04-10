import { seededRandom } from '../utils/mathUtils';
import { format, subDays, startOfToday } from 'date-fns';

/**
 * Generates deterministic synthetic dispensing history for medicines
 * @param {Array} medicines 
 * @returns {Array} Array of { medicineId, medicineName, history: [{ date, units }] }
 */
export const generateDispensingHistory = (medicines) => {
  const today = startOfToday();
  
  return medicines.map(medicine => {
    const random = seededRandom(medicine.id);
    const history = [];
    
    // Base daily dispensing rate = quantity / 90 (covers ~90 days)
    const baseRate = medicine.quantity / 90;
    
    for (let i = 180; i >= 0; i--) {
      const date = subDays(today, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      
      // Random variation factor 0.6 to 1.4
      let rate = baseRate * (0.6 + random() * 0.8);
      
      // Weekends 20% less
      if (isWeekend) {
        rate *= 0.8;
      }
      
      // Monthly surge: one random week per month has 40% higher dispensing
      // We can use the week of the month as a proxy
      const dayOfMonth = date.getDate();
      if (dayOfMonth >= 7 && dayOfMonth <= 14) {
        rate *= 1.4;
      }
      
      history.push({
        date: dateStr,
        units: Math.round(rate)
      });
    }
    
    return {
      medicineId: medicine.id,
      medicineName: medicine.name,
      history
    };
  });
};
