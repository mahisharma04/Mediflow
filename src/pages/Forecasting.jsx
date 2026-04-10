import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  AlertOctagon, 
  Activity, 
  ShoppingCart, 
  Download,
  Calendar
} from 'lucide-react';
import { 
  ComposedChart, 
  Line, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  ReferenceLine 
} from 'recharts';
import { useInventory } from '../context/InventoryContext';
import { forecastDemand, calculateReorderPoint, getDaysUntilStockout } from '../utils/forecastUtils';
import { formatDate } from '../utils/dateUtils';
import { exportToCSV } from '../utils/csvExport';
import Button from '../components/ui/Button';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';

const Forecasting = () => {
  const { medicines, dispensingHistory, loading } = useInventory();
  const [period, setPeriod] = useState(30);
  const [selectedMedicineId, setSelectedMedicineId] = useState('all');

  const forecasts = useMemo(() => {
    if (loading || !medicines.length || !dispensingHistory.length) return [];
    
    if (selectedMedicineId === 'all') {
      // Show top 5 by quantity
      const top5 = [...medicines].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
      return top5.map(med => {
        const history = dispensingHistory.find(h => h.medicineId === med.id)?.history || [];
        return {
          medicine: med,
          forecast: forecastDemand(history, period)
        };
      }).filter(f => f.medicine);
    } else {
      const med = medicines.find(m => m.id === selectedMedicineId);
      if (!med) return [];
      const history = dispensingHistory.find(h => h.medicineId === selectedMedicineId)?.history || [];
      return [{
        medicine: med,
        forecast: forecastDemand(history, period)
      }];
    }
  }, [medicines, dispensingHistory, selectedMedicineId, period, loading]);

  const tableData = useMemo(() => {
    return medicines.map(med => {
      const history = dispensingHistory.find(h => h.medicineId === med.id)?.history || [];
      const reorderInfo = calculateReorderPoint(history);
      const daysUntilStockout = getDaysUntilStockout(med.quantity, history);
      return {
        ...med,
        ...reorderInfo,
        daysUntilStockout,
        costEstimate: reorderInfo.suggestedOrderQty * med.price
      };
    }).sort((a, b) => a.daysUntilStockout - b.daysUntilStockout);
  }, [medicines, dispensingHistory]);

  const stats = useMemo(() => {
    const willStockout30D = tableData.filter(d => d.daysUntilStockout <= 30).length;
    const avgDailyUsage = tableData.reduce((acc, d) => acc + d.averageDailyUsage, 0) / (tableData.length || 1);
    const totalReorderValue = tableData
      .filter(d => d.quantity < d.reorderPoint)
      .reduce((acc, d) => acc + d.costEstimate, 0);

    return {
      totalForecasted: medicines.length,
      willStockout30D,
      avgDailyUsage,
      totalReorderValue
    };
  }, [tableData, medicines]);

  const handleExport = () => {
    const exportData = tableData.map(d => ({
      Medicine: d.name,
      'Current Stock': d.quantity,
      'Avg Daily Usage': d.averageDailyUsage.toFixed(2),
      'Days Until Stockout': d.daysUntilStockout === Infinity ? 'N/A' : d.daysUntilStockout,
      'Reorder Point': d.reorderPoint,
      'Suggested Order': d.suggestedOrderQty,
      'Estimated Cost': d.costEstimate.toFixed(2)
    }));
    exportToCSV(exportData, `Mediflow_Forecast_${new Date().toISOString().split('T')[0]}`);
  };

  const chartColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const combinedChartData = useMemo(() => {
    if (!forecasts.length || !forecasts[0].forecast.length) return [];
    
    const dates = forecasts[0].forecast.map(f => f.date);
    return dates.map(date => {
      const entry = { date };
      forecasts.forEach((f, idx) => {
        const forecastPoint = f.forecast.find(fp => fp.date === date);
        if (forecastPoint) {
          entry[`${f.medicine.id}_projected`] = forecastPoint.projected;
          entry[`${f.medicine.id}_upper`] = forecastPoint.upper;
          entry[`${f.medicine.id}_lower`] = forecastPoint.lower;
          entry[`${f.medicine.id}_range`] = [forecastPoint.lower, forecastPoint.upper];
        }
      });
      return entry;
    });
  }, [forecasts]);

  if (loading) return <div className="p-6 text-center mt-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>Loading forecasts...</div>;

  if (!medicines.length) return <div className="p-6 text-center mt-20 text-slate-500">No medicines found in inventory to forecast.</div>;

  if (!forecasts.length || !combinedChartData.length) return (
    <div className="p-6 text-center mt-20 text-slate-500">
      <AlertOctagon className="w-12 h-12 mx-auto mb-4 opacity-20" />
      <h3 className="text-lg font-bold text-slate-800">No Forecasting Data Available</h3>
      <p className="max-w-xs mx-auto mt-2">Insufficient dispensing history to generate reliable forecasts for the selected period.</p>
    </div>
  );

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Demand Forecasting</h1>
          <p className="text-slate-500 text-sm">AI-powered predictions based on dispensing history</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {[30, 60, 90].map(d => (
              <button
                key={d}
                onClick={() => setPeriod(d)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${period === d ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {d}D
              </button>
            ))}
          </div>
          
          <select 
            value={selectedMedicineId}
            onChange={(e) => setSelectedMedicineId(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="all">All Medicines (Top 5)</option>
            {medicines.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          
          <Button variant="outline" onClick={handleExport} className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard 
          title="Medicines Forecasted" 
          value={stats.totalForecasted} 
          icon={TrendingUp} 
          color="blue" 
        />
        <div className={`bg-white rounded-xl p-5 shadow-sm border ${stats.willStockout30D > 0 ? 'border-red-100 bg-red-50/30' : 'border-slate-100'}`}>
          <div className="flex justify-between items-start mb-4">
            <div className={`p-2 rounded-lg ${stats.willStockout30D > 0 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
              <AlertOctagon className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Will Stockout (30D)</h3>
          <p className={`text-2xl font-bold mt-1 ${stats.willStockout30D > 0 ? 'text-red-600' : 'text-slate-800'}`}>{stats.willStockout30D}</p>
        </div>
        <StatCard 
          title="Avg Daily Usage" 
          value={stats.avgDailyUsage.toFixed(1)} 
          icon={Activity} 
          color="indigo" 
        />
        <StatCard 
          title="Total Reorder Value" 
          value={`$${stats.totalReorderValue.toLocaleString()}`} 
          icon={ShoppingCart} 
          color="green" 
        />
      </div>

      {/* Main Forecast Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-800">
            Stock Level Projection — {selectedMedicineId === 'all' ? 'Top 5 Medicines' : medicines.find(m => m.id === selectedMedicineId)?.name}
          </h2>
          <p className="text-slate-500 text-sm">Shaded area represents confidence interval</p>
        </div>
        
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={combinedChartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(date) => formatDate(date, 'MMM dd')}
                minTickGap={30}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}K` : val}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="top" height={36}/>
              
              <ReferenceLine isFront x={combinedChartData[0]?.date} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: 'Start', position: 'insideTopLeft', fill: '#94a3b8', fontSize: 10 }} />
              <ReferenceLine isFront y={0} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Stockout', position: 'insideBottomLeft', fill: '#ef4444', fontSize: 10 }} />
              
              {forecasts.map((f, idx) => (
                <React.Fragment key={f.medicine.id}>
                  <Area
                    type="monotone"
                    dataKey={`${f.medicine.id}_range`}
                    stroke="none"
                    fill={chartColors[idx % chartColors.length]}
                    fillOpacity={0.1}
                    legendType="none"
                  />
                  <Line
                    type="monotone"
                    dataKey={`${f.medicine.id}_projected`}
                    name={f.medicine.name}
                    stroke={chartColors[idx % chartColors.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                </React.Fragment>
              ))}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Medicine Forecast Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50">
          <h2 className="text-lg font-bold text-slate-800">Reorder Recommendations</h2>
          <p className="text-slate-500 text-sm">Based on projected demand and current stock levels</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-4">Medicine</th>
                <th className="px-6 py-4 text-center">Current Stock</th>
                <th className="px-6 py-4 text-center">Avg Daily Usage</th>
                <th className="px-6 py-4 text-center">Days Until Stockout</th>
                <th className="px-6 py-4 text-center">Reorder Point</th>
                <th className="px-6 py-4 text-center">Suggested Order</th>
                <th className="px-6 py-4 text-center">Urgency</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {tableData.map((row) => (
                <tr key={row.id} className={`hover:bg-slate-50 transition-colors ${row.quantity < row.reorderPoint ? 'bg-red-50/30' : ''}`}>
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-800">{row.name}</p>
                    <p className="text-xs text-slate-400">{row.category}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-medium text-slate-700">{row.quantity} {row.unit}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-slate-600">{row.averageDailyUsage.toFixed(1)}/day</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center">
                      <span className={`font-bold ${row.daysUntilStockout < 14 ? 'text-red-500' : row.daysUntilStockout < 30 ? 'text-amber-500' : 'text-green-500'}`}>
                        {row.daysUntilStockout === Infinity ? '∞' : `${row.daysUntilStockout} days`}
                      </span>
                      <div className="w-20 h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${row.daysUntilStockout < 14 ? 'bg-red-500' : row.daysUntilStockout < 30 ? 'bg-amber-500' : 'bg-green-500'}`}
                          style={{ width: `${Math.min(100, (row.daysUntilStockout / 90) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <p className="font-medium text-slate-700">{row.reorderPoint}</p>
                    <p className="text-[10px] text-slate-400">Safety: {row.safetyStock}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <p className="font-medium text-slate-700">{row.suggestedOrderQty} {row.unit}</p>
                    <p className="text-[10px] text-slate-400">~${row.costEstimate.toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Badge 
                      variant={
                        row.daysUntilStockout < 7 ? 'danger' : 
                        row.daysUntilStockout < 14 ? 'warning' : 
                        row.daysUntilStockout < 30 ? 'info' : 'success'
                      }
                    >
                      {row.daysUntilStockout < 7 ? 'Critical' : 
                       row.daysUntilStockout < 14 ? 'High' : 
                       row.daysUntilStockout < 30 ? 'Medium' : 'Low'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50">
                      Mark for Reorder
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            Showing forecasts for {medicines.length} medicines based on 180-day dispensing history
          </p>
        </div>
      </div>
    </div>
  );
};

export default Forecasting;
