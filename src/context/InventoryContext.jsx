import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { getStatus } from '../data/medicines';
import { generateId } from '../utils/helpers';
import { isExpiringSoon, daysBetween } from '../utils/dateUtils';
import { ACTIVITY_TYPES } from '../data/activityTypes';
import { 
  fetchMedicines, 
  createMedicine, 
  updateMedicineApi, 
  deleteMedicineApi, 
  fetchActivity, 
  createActivity 
} from '../utils/api';
import { generateDispensingHistory } from '../data/dispensingHistory';
import { runComplianceCheck } from '../utils/complianceUtils';
import { detectAnomalies } from '../utils/anomalyUtils';
import { startOfToday } from 'date-fns';

const InventoryContext = createContext();

export const InventoryProvider = ({ children }) => {
  const [medicines, setMedicines] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [meds, activities] = await Promise.all([
          fetchMedicines(),
          fetchActivity()
        ]);
        setMedicines(meds);
        setRecentActivity(activities);
      } catch (err) {
        console.error('Failed to load inventory data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const logActivity = async (type, medicineName, medicineId, details) => {
    const newActivity = {
      id: Date.now().toString(),
      type,
      medicineName,
      medicineId,
      timestamp: new Date().toISOString(),
      details,
    };
    
    try {
      await createActivity(newActivity);
      setRecentActivity(prev => [newActivity, ...prev].slice(0, 20));
    } catch (err) {
      console.error('Failed to log activity:', err);
    }
  };

  const addMedicine = async (data) => {
    const id = generateId();
    const status = getStatus(data.quantity);
    const newMedicine = { ...data, id, status };
    
    try {
      await createMedicine(newMedicine);
      setMedicines(prev => [...prev, newMedicine]);
      await logActivity(ACTIVITY_TYPES.MEDICINE_ADDED, data.name, id, `Added new medicine to inventory`);
      
      if (status === 'Low Stock') {
        await logActivity(ACTIVITY_TYPES.LOW_STOCK_ALERT, data.name, id, `Medicine added with low stock`);
      } else if (status === 'Out of Stock') {
        await logActivity(ACTIVITY_TYPES.OUT_OF_STOCK, data.name, id, `Medicine added with zero stock`);
      }
    } catch (err) {
      console.error('Failed to add medicine:', err);
      throw err;
    }
  };

  const updateMedicine = async (id, data) => {
    const oldMed = medicines.find(m => m.id === id);
    if (!oldMed) return;

    const status = getStatus(data.quantity);
    const updatedMed = { ...oldMed, ...data, status };
    
    try {
      await updateMedicineApi(id, updatedMed);
      setMedicines(prev => prev.map(med => med.id === id ? updatedMed : med));
      
      // Log stock changes
      if (oldMed.quantity !== data.quantity) {
        await logActivity(ACTIVITY_TYPES.STOCK_UPDATED, oldMed.name, id, `Stock changed from ${oldMed.quantity} to ${data.quantity}`);
        
        if (status === 'Low Stock' && oldMed.status !== 'Low Stock') {
          await logActivity(ACTIVITY_TYPES.LOW_STOCK_ALERT, oldMed.name, id, `Stock level is now critically low`);
        } else if (status === 'Out of Stock' && oldMed.status !== 'Out of Stock') {
          await logActivity(ACTIVITY_TYPES.OUT_OF_STOCK, oldMed.name, id, `Medicine is now out of stock`);
        }
      } else {
        await logActivity(ACTIVITY_TYPES.STOCK_UPDATED, oldMed.name, id, `Medicine details updated`);
      }
    } catch (err) {
      console.error('Failed to update medicine:', err);
      throw err;
    }
  };

  const deleteMedicine = async (id) => {
    const medicine = medicines.find(m => m.id === id);
    if (medicine) {
      try {
        await deleteMedicineApi(id);
        setMedicines(prev => prev.filter(med => med.id !== id));
        await logActivity(ACTIVITY_TYPES.MEDICINE_DELETED, medicine.name, id, `Removed from inventory`);
      } catch (err) {
        console.error('Failed to delete medicine:', err);
        throw err;
      }
    }
  };

  // Advanced data processing
  const dispensingHistory = useMemo(() => generateDispensingHistory(medicines), [medicines]);
  const complianceResults = useMemo(() => runComplianceCheck(medicines), [medicines]);
  const anomalyResults = useMemo(() => detectAnomalies(medicines, dispensingHistory), [medicines, dispensingHistory]);

  const computedStats = useMemo(() => {
    const totalMedicines = medicines.length;
    const totalUnits = medicines.reduce((acc, med) => acc + med.quantity, 0);
    const totalStockValue = medicines.reduce((acc, med) => acc + (med.quantity * med.price), 0);
    const lowStockCount = medicines.filter(med => med.status === 'Low Stock').length;
    const outOfStockCount = medicines.filter(med => med.status === 'Out of Stock').length;
    const inStockCount = medicines.filter(med => med.status === 'In Stock').length;
    const expiringIn60Days = medicines.filter(med => isExpiringSoon(med.expiry, 60)).length;
    const avgStockPerMedicine = totalMedicines > 0 ? totalUnits / totalMedicines : 0;

    const categoryCounts = medicines.reduce((acc, med) => {
      acc[med.category] = (acc[med.category] || 0) + 1;
      return acc;
    }, {});

    const supplierCounts = medicines.reduce((acc, med) => {
      acc[med.supplier] = (acc[med.supplier] || 0) + 1;
      return acc;
    }, {});

    const topMedicinesByStock = [...medicines]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    return {
      totalMedicines,
      totalUnits,
      totalStockValue,
      lowStockCount,
      outOfStockCount,
      inStockCount,
      expiringIn60Days,
      avgStockPerMedicine,
      categoryCounts,
      supplierCounts,
      topMedicinesByStock
    };
  }, [medicines]);

  return (
    <InventoryContext.Provider value={{ 
      medicines, 
      addMedicine, 
      updateMedicine, 
      deleteMedicine, 
      recentActivity, 
      computedStats,
      dispensingHistory,
      complianceResults,
      anomalyResults,
      loading,
      error
    }}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => useContext(InventoryContext);
