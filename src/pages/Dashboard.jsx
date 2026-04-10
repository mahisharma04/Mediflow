import React, { useState, useEffect, useMemo } from 'react';
import { Pill, AlertTriangle, DollarSign, Calendar, Activity, TrendingUp, ShieldCheck, AlertOctagon, ChevronRight } from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { Link } from 'react-router-dom';
import { getDaysUntilStockout } from '../utils/forecastUtils';
import StatCard from '../components/ui/StatCard';
import StockTrendChart from '../components/charts/StockTrendChart';
import MonthlyUsageChart from '../components/charts/MonthlyUsageChart';
import TopMedicinesChart from '../components/charts/TopMedicinesChart';
import Badge from '../components/ui/Badge';
import { getTimeAgo } from '../utils/dateUtils';
import SkeletonLoader from '../components/ui/SkeletonLoader';

const Dashboard = () => {
  const { computedStats, recentActivity, medicines, dispensingHistory, complianceResults, anomalyResults, loading } = useInventory();
  const [isLoading, setIsLoading] = useState(true);

  const forecastAlertCount = useMemo(() => {
    return medicines.filter(m => {
      const history = dispensingHistory.find(h => h.medicineId === m.id)?.history || [];
      return getDaysUntilStockout(m.quantity, history) < 14;
    }).length;
  }, [medicines, dispensingHistory]);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setIsLoading(false), 800);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => <SkeletonLoader key={i} className="h-32" />)}
        </div>
        <div className="grid grid-cols-2 gap-5">
          {[...Array(2)].map((_, i) => <SkeletonLoader key={i} className="h-80" />)}
        </div>
        <div className="grid grid-cols-2 gap-5">
          {[...Array(2)].map((_, i) => <SkeletonLoader key={i} className="h-64" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard 
          title="Total Medicines" 
          value={computedStats.totalMedicines} 
          subtitle="Active SKUs" 
          icon={Pill} 
          colorClass="bg-blue-50 text-blue-600"
          progress={(computedStats.inStockCount / computedStats.totalMedicines) * 100}
        />
        <StatCard 
          title="Low Stock Alerts" 
          value={computedStats.lowStockCount} 
          subtitle="Low stock medicines" 
          icon={AlertTriangle} 
          colorClass="bg-amber-50 text-amber-500"
          sublabel={`${computedStats.outOfStockCount} completely out of stock`}
        />
        <StatCard 
          title="Total Stock Value" 
          value={computedStats.totalStockValue} 
          subtitle="Across all medicines" 
          icon={DollarSign} 
          colorClass="bg-green-50 text-green-600"
          isCurrency={true}
          sublabel={`Avg $${(computedStats.totalStockValue / (computedStats.totalUnits || 1)).toFixed(2)} per unit`}
        />
        <StatCard 
          title="Expiring Soon" 
          value={computedStats.expiringIn60Days} 
          subtitle="Within 60 days" 
          icon={Calendar} 
          colorClass="bg-red-50 text-red-500"
          sublabel={computedStats.expiringIn60Days > 0 ? "Action required" : "All clear"}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Stock Trend</h3>
              <p className="text-slate-400 text-xs">Total units across last 7 days</p>
            </div>
          </div>
          <StockTrendChart totalUnits={computedStats.totalUnits} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Monthly Usage</h3>
              <p className="text-slate-400 text-xs">Total units dispensed per month</p>
            </div>
          </div>
          <MonthlyUsageChart />
        </div>
      </div>

      {/* Bottom Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Top Medicines</h3>
              <p className="text-slate-400 text-xs">Sorted by stock quantity</p>
            </div>
          </div>
          <TopMedicinesChart medicines={computedStats.topMedicinesByStock} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-800">Recent Activity</h3>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Live Feed</p>
          </div>
          
          <div className="space-y-4">
            {recentActivity.length > 0 ? (
              recentActivity.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex gap-4 items-start py-3 border-b border-slate-50 last:border-0 transition-colors hover:bg-slate-50/50 rounded-lg px-2 -mx-2">
                  <div className="mt-1">
                    <Badge status={activity.type === 'medicine_added' ? 'In Stock' : activity.type.includes('stock') ? 'Low Stock' : 'Out of Stock'}>
                      {activity.type.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{activity.medicineName}</p>
                    <p className="text-xs text-slate-500 truncate">{activity.details}</p>
                  </div>
                  <div className="text-[10px] text-slate-400 whitespace-nowrap mt-1">
                    {getTimeAgo(activity.timestamp)}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <Activity className="w-12 h-12 mb-3 opacity-20" />
                <p className="text-sm font-medium">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Insight Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link to="/forecasting" className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className={`p-2 rounded-lg ${forecastAlertCount > 0 ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'}`}>
              <TrendingUp className="w-5 h-5" />
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
          </div>
          <h4 className="text-slate-800 font-bold mb-1">Forecasting Alert</h4>
          <p className="text-xs text-slate-500 mb-3">
            {forecastAlertCount > 0 
              ? `${forecastAlertCount} medicines will stockout in <14 days` 
              : "All stock levels healthy for the next 14 days"}
          </p>
          <div className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full inline-block ${forecastAlertCount > 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
            {forecastAlertCount > 0 ? 'Urgent Reorder' : 'Healthy'}
          </div>
        </Link>

        <Link to="/compliance" className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className={`p-2 rounded-lg ${complianceResults.summary.complianceScore >= 90 ? 'bg-green-50 text-green-500' : 'bg-amber-50 text-amber-500'}`}>
              <ShieldCheck className="w-5 h-5" />
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
          </div>
          <h4 className="text-slate-800 font-bold mb-1">Compliance Score</h4>
          <div className="flex items-end gap-2 mb-3">
            <span className="text-2xl font-black text-slate-800 leading-none">{complianceResults.summary.complianceScore}</span>
            <span className="text-[10px] text-slate-400 font-bold mb-0.5">/ 100</span>
          </div>
          <div className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full inline-block ${complianceResults.summary.complianceScore >= 90 ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
            {complianceResults.summary.complianceScore >= 90 ? 'Fully Compliant' : 'Attention Required'}
          </div>
        </Link>

        <Link to="/anomalies" className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className={`p-2 rounded-lg ${anomalyResults.summary.high > 0 ? 'bg-amber-50 text-amber-500' : 'bg-blue-50 text-blue-500'}`}>
              <AlertOctagon className="w-5 h-5" />
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
          </div>
          <h4 className="text-slate-800 font-bold mb-1">Active Anomalies</h4>
          <p className="text-xs text-slate-500 mb-3">
            {anomalyResults.summary.high} critical issues detected in inventory patterns
          </p>
          <div className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full inline-block ${anomalyResults.summary.high > 0 ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
            {anomalyResults.summary.high > 0 ? `${anomalyResults.summary.high} High Severity` : 'Patterns Normal'}
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
