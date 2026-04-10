import React, { useState, useMemo } from 'react';
import { Boxes, TrendingUp, BarChart2, AlertOctagon, Check, AlertTriangle, XCircle } from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import StatCard from '../components/ui/StatCard';
import StockTrendChart from '../components/charts/StockTrendChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import MonthlyUsageChart from '../components/charts/MonthlyUsageChart';
import { formatCurrency } from '../utils/helpers';

const Analytics = () => {
  const { medicines, computedStats } = useInventory();
  const [timeFilter, setTimeFilter] = useState('All');

  const supplierData = useMemo(() => {
    const suppliers = medicines.reduce((acc, med) => {
      if (!acc[med.supplier]) {
        acc[med.supplier] = { name: med.supplier, count: 0, value: 0, statuses: { 'In Stock': 0, 'Low Stock': 0, 'Out of Stock': 0 } };
      }
      acc[med.supplier].count += 1;
      acc[med.supplier].value += med.quantity * med.price;
      acc[med.supplier].statuses[med.status] += 1;
      return acc;
    }, {});

    return Object.values(suppliers).sort((a, b) => b.value - a.value);
  }, [medicines]);

  const stockStatusPercent = useMemo(() => {
    const total = medicines.length || 1;
    return {
      inStock: ((computedStats.inStockCount / total) * 100).toFixed(1),
      lowStock: ((computedStats.lowStockCount / total) * 100).toFixed(1),
      outOfStock: ((computedStats.outOfStockCount / total) * 100).toFixed(1)
    };
  }, [medicines, computedStats]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Bar */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500 font-medium">
          Showing analytics for <span className="text-slate-800 font-bold">{timeFilter === 'All' ? 'All Time' : `Last ${timeFilter}`}</span>
        </p>
        <div className="flex bg-slate-100 rounded-lg p-1 gap-1">
          {['7D', '30D', '90D', 'All'].map(filter => (
            <button
              key={filter}
              onClick={() => setTimeFilter(filter)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                timeFilter === filter ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Row 1 - Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard 
          title="Total Units" 
          value={computedStats.totalUnits} 
          subtitle="Stocked quantity" 
          icon={Boxes} 
          colorClass="bg-blue-50 text-blue-600"
        />
        <StatCard 
          title="Portfolio Value" 
          value={computedStats.totalStockValue} 
          subtitle="Inventory worth" 
          icon={TrendingUp} 
          colorClass="bg-green-50 text-green-600"
          isCurrency={true}
        />
        <StatCard 
          title="Avg Stock/Medicine" 
          value={Math.round(computedStats.avgStockPerMedicine)} 
          subtitle="Units per SKU" 
          icon={BarChart2} 
          colorClass="bg-indigo-50 text-indigo-600"
        />
        <StatCard 
          title="Out of Stock" 
          value={computedStats.outOfStockCount} 
          subtitle="Need restocking" 
          icon={AlertOctagon} 
          colorClass="bg-red-50 text-red-600"
        />
      </div>

      {/* Row 2 - Major Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-800">Stock Levels Over Time</h3>
          <p className="text-slate-400 text-xs mb-4">Daily inventory snapshots</p>
          <StockTrendChart totalUnits={computedStats.totalUnits} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-800">Category Breakdown</h3>
          <p className="text-slate-400 text-xs mb-4">Stock distribution by type</p>
          <CategoryPieChart medicines={medicines} />
        </div>
      </div>

      {/* Row 3 - Full Width Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 className="text-lg font-bold text-slate-800">Monthly Dispensing Volume</h3>
        <p className="text-slate-400 text-xs mb-4">Units dispensed per month with average</p>
        <MonthlyUsageChart height={280} showAverage={true} />
      </div>

      {/* Row 4 - Detailed Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Supplier Breakdown */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Inventory by Supplier</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-slate-50">
                <tr>
                  <th className="pb-3 text-xs font-semibold text-slate-400 uppercase">Supplier</th>
                  <th className="pb-3 text-xs font-semibold text-slate-400 uppercase text-right">SKUs</th>
                  <th className="pb-3 text-xs font-semibold text-slate-400 uppercase text-right">Value</th>
                  <th className="pb-3 text-xs font-semibold text-slate-400 uppercase text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {supplierData.map((s, i) => (
                  <tr key={i}>
                    <td className="py-3 text-sm font-medium text-slate-700">{s.name}</td>
                    <td className="py-3 text-sm text-slate-500 text-right">{s.count}</td>
                    <td className="py-3 text-sm text-slate-500 text-right font-medium">{formatCurrency(s.value)}</td>
                    <td className="py-3 text-right">
                      <div className="flex gap-1 justify-end">
                        {s.statuses['In Stock'] > 0 && <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>}
                        {s.statuses['Low Stock'] > 0 && <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>}
                        {s.statuses['Out of Stock'] > 0 && <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stock Status Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Stock Status Summary</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">In Stock</p>
                  <p className="text-xs text-slate-500">{stockStatusPercent.inStock}% of inventory</p>
                </div>
              </div>
              <span className="text-lg font-bold text-slate-800">{computedStats.inStockCount}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Low Stock</p>
                  <p className="text-xs text-slate-500">Needs attention</p>
                </div>
              </div>
              <span className="text-lg font-bold text-slate-800">{computedStats.lowStockCount}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Out of Stock</p>
                  <p className="text-xs text-slate-500">Needs restocking</p>
                </div>
              </div>
              <span className="text-lg font-bold text-slate-800">{computedStats.outOfStockCount}</span>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <div className="flex h-4 w-full rounded-full overflow-hidden mb-2">
                <div className="bg-green-500 h-full transition-all duration-500" style={{ width: `${stockStatusPercent.inStock}%` }}></div>
                <div className="bg-amber-500 h-full transition-all duration-500" style={{ width: `${stockStatusPercent.lowStock}%` }}></div>
                <div className="bg-red-500 h-full transition-all duration-500" style={{ width: `${stockStatusPercent.outOfStock}%` }}></div>
              </div>
              <div className="flex justify-between text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <span>Healthy</span>
                <span>Restock</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
