import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  CalendarX, 
  AlertTriangle, 
  CheckCircle, 
  TrendingDown, 
  ChevronDown, 
  ChevronUp,
  Plus,
  Minus
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  ReferenceLine
} from 'recharts';
import { useInventory } from '../context/InventoryContext';
import { generateCascadePlan } from '../utils/expiryUtils';
import { daysBetween, formatDate } from '../utils/dateUtils';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { useToast } from '../context/ToastContext';

const ExpiryPlanner = () => {
  const { medicines, dispensingHistory, loading, updateMedicine } = useInventory();
  const { showToast } = useToast();
  const [expandedCategories, setExpandedCategories] = useState({});
  const [logModal, setLogModal] = useState({ show: false, medicine: null, units: 0 });

  const { plan, totalWasteRisk, rawPlan } = useMemo(() => {
    if (loading || !medicines.length) return { plan: [], totalWasteRisk: 0, rawPlan: [] };
    return generateCascadePlan(medicines, dispensingHistory);
  }, [medicines, dispensingHistory, loading]);

  const stats = useMemo(() => {
    const within30 = rawPlan.filter(p => daysBetween(new Date(), p.expiry) <= 30).length;
    const within90 = rawPlan.filter(p => daysBetween(new Date(), p.expiry) <= 90).length;
    const highRiskValue = rawPlan.filter(p => p.risk === "HIGH").reduce((acc, p) => acc + (p.quantity * p.price), 0);
    const efficiency = Math.round((rawPlan.filter(p => p.risk !== "HIGH").length / (rawPlan.length || 1)) * 100);

    return { within30, within90, highRiskValue, efficiency };
  }, [rawPlan]);

  const toggleCategory = (cat) => {
    setExpandedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleLogDispensing = (medicine) => {
    setLogModal({ show: true, medicine, units: medicine.dailyDispenseTarget });
  };

  const confirmLog = async () => {
    try {
      const newQty = Math.max(0, logModal.medicine.quantity - logModal.units);
      await updateMedicine(logModal.medicine.id, { quantity: newQty });
      showToast(`Logged dispensing for ${logModal.medicine.name}`, 'success');
      setLogModal({ show: false, medicine: null, units: 0 });
    } catch (err) {
      showToast('Failed to log dispensing', 'error');
    }
  };

  const ganttData = useMemo(() => {
    return rawPlan.slice(0, 15).map(p => ({
      name: p.name,
      start: 0,
      duration: Math.max(0, daysBetween(new Date(), p.expiry)),
      expiry: p.expiry,
      quantity: p.quantity,
      target: p.dailyDispenseTarget
    }));
  }, [rawPlan]);

  if (loading) return <div className="p-6">Loading expiry plan...</div>;

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Alert */}
      {totalWasteRisk > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 mb-6 flex justify-between items-center">
          <div className="flex items-center gap-3 text-amber-800">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <p className="font-medium">
              {totalWasteRisk} medicines are at high risk of expiry waste. Follow the cascade plan below to minimize losses.
            </p>
          </div>
          <Button variant="outline" size="sm" className="bg-white border-amber-200 text-amber-700 hover:bg-amber-100">
            View High Risk
          </Button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 rounded-lg bg-red-100 text-red-600">
              <CalendarX className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Expiring within 30D</h3>
          <p className="text-2xl font-bold mt-1 text-red-600">{stats.within30}</p>
        </div>
        
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 rounded-lg bg-amber-100 text-amber-600">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Expiring within 90D</h3>
          <p className="text-2xl font-bold mt-1 text-amber-600">{stats.within90}</p>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 bg-red-50/20">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 rounded-lg bg-red-100 text-red-600">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Potential Waste Value</h3>
          <p className="text-2xl font-bold mt-1 text-slate-800">${stats.highRiskValue.toLocaleString()}</p>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 bg-green-50/20">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 rounded-lg bg-green-100 text-green-600">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Cascade Efficiency</h3>
          <p className="text-2xl font-bold mt-1 text-green-600">{stats.efficiency}%</p>
        </div>
      </div>

      {/* Timeline Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-800">Expiry Cascade Timeline</h2>
          <p className="text-slate-500 text-sm">Each bar represents a medicine's dispensing window — earlier expiry = higher priority</p>
        </div>
        
        <div className="w-full" style={{ height: `${Math.max(300, ganttData.length * 32 + 60)}px` }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={ganttData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
              <XAxis type="number" domain={[0, 180]} hide />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={120}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white p-3 rounded-xl shadow-xl border border-slate-100">
                        <p className="font-bold text-slate-800 mb-1">{data.name}</p>
                        <p className="text-xs text-slate-500">Expiry: {formatDate(data.expiry)}</p>
                        <p className="text-xs text-slate-500">Qty: {data.quantity}</p>
                        <p className="text-xs font-semibold text-blue-600 mt-1">Target: {data.target} units/day</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="duration" radius={[0, 4, 4, 0]} barSize={16}>
                {ganttData.map((entry, index) => {
                  let color = '#3b82f6'; // default blue
                  if (entry.duration < 30) color = '#ef4444';
                  else if (entry.duration < 60) color = '#f59e0b';
                  else if (entry.duration < 90) color = '#10b981';
                  return <Cell key={`cell-${index}`} fill={color} />;
                })}
              </Bar>
              <ReferenceLine x={30} stroke="#cbd5e1" strokeDasharray="3 3" label={{ value: '30D', position: 'top', fill: '#94a3b8', fontSize: 10 }} />
              <ReferenceLine x={60} stroke="#cbd5e1" strokeDasharray="3 3" label={{ value: '60D', position: 'top', fill: '#94a3b8', fontSize: 10 }} />
              <ReferenceLine x={90} stroke="#cbd5e1" strokeDasharray="3 3" label={{ value: '90D', position: 'top', fill: '#94a3b8', fontSize: 10 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Accordions */}
      <div className="space-y-4">
        {plan.map((catGroup) => (
          <div key={catGroup.category} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div 
              className="flex justify-between items-center px-6 py-4 cursor-pointer hover:bg-slate-50 transition-colors"
              onClick={() => toggleCategory(catGroup.category)}
            >
              <div className="flex items-center gap-3">
                <h3 className="font-bold text-slate-800">{catGroup.category}</h3>
                <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {catGroup.medicines.length} Items
                </span>
              </div>
              <div className="flex items-center gap-6">
                {catGroup.totalRiskValue > 0 && (
                  <span className="text-xs font-medium text-red-500">
                    Waste Risk: ${catGroup.totalRiskValue.toLocaleString()}
                  </span>
                )}
                {expandedCategories[catGroup.category] ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
              </div>
            </div>

            {expandedCategories[catGroup.category] && (
              <div className="overflow-x-auto border-t border-slate-50">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="px-6 py-3">Medicine</th>
                      <th className="px-6 py-3 text-center">Quantity</th>
                      <th className="px-6 py-3 text-center">Expiry Date</th>
                      <th className="px-6 py-3 text-center">Days Left</th>
                      <th className="px-6 py-3 text-center">Daily Target</th>
                      <th className="px-6 py-3 text-center">Waste Risk</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {catGroup.medicines.map((med) => {
                      const daysLeft = daysBetween(new Date(), med.expiry);
                      return (
                        <tr key={med.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-bold text-slate-800">{med.name}</p>
                            <p className="text-[10px] text-slate-400">Batch: {med.batchNumber}</p>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="font-medium text-slate-600">{med.quantity} {med.unit}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="text-slate-600">{formatDate(med.expiry)}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex flex-col items-center">
                              <span className={`font-bold ${daysLeft < 30 ? 'text-red-500' : daysLeft < 60 ? 'text-amber-500' : 'text-green-500'}`}>
                                {daysLeft} days
                              </span>
                              <div className="w-16 h-1 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${daysLeft < 30 ? 'bg-red-500' : daysLeft < 60 ? 'bg-amber-500' : 'bg-green-500'}`}
                                  style={{ width: `${Math.min(100, (daysLeft / 180) * 100)}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <p className="font-bold text-blue-600">{med.dailyDispenseTarget}</p>
                            <p className="text-[10px] text-slate-400">units/day</p>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <Badge variant={med.risk === 'HIGH' ? 'danger' : med.risk === 'MEDIUM' ? 'warning' : 'success'}>
                              {med.risk}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-blue-600 border-blue-200"
                              onClick={() => handleLogDispensing(med)}
                            >
                              Log Dispensing
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Log Dispensing Modal */}
      {logModal.show && (
        <Modal 
          isOpen={logModal.show} 
          onClose={() => setLogModal({ show: false, medicine: null, units: 0 })}
          title={`Log Dispensing: ${logModal.medicine.name}`}
        >
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Units dispensed today</label>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setLogModal(prev => ({ ...prev, units: Math.max(0, prev.units - 1) }))}
                  className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  <Minus className="w-4 h-4 text-slate-600" />
                </button>
                <input 
                  type="number" 
                  value={logModal.units}
                  onChange={(e) => setLogModal(prev => ({ ...prev, units: parseInt(e.target.value) || 0 }))}
                  className="w-full text-center text-xl font-bold bg-slate-50 border-none focus:ring-0 rounded-xl py-3"
                />
                <button 
                  onClick={() => setLogModal(prev => ({ ...prev, units: prev.units + 1 }))}
                  className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  <Plus className="w-4 h-4 text-slate-600" />
                </button>
              </div>
              <p className="text-center text-xs text-slate-400 mt-2">Target: {logModal.medicine.dailyDispenseTarget} units</p>
            </div>
            
            <div className="bg-blue-50 rounded-xl p-4 flex gap-3">
              <CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0" />
              <p className="text-sm text-blue-800">
                This will reduce the current stock from <strong>{logModal.medicine.quantity}</strong> to <strong>{logModal.medicine.quantity - logModal.units}</strong>.
              </p>
            </div>

            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setLogModal({ show: false, medicine: null, units: 0 })}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                onClick={confirmLog}
              >
                Confirm
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ExpiryPlanner;
