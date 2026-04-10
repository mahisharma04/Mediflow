import React, { useState, useMemo } from 'react';
import { 
  AlertOctagon, 
  TrendingDown, 
  PackageX, 
  CalendarX, 
  DollarSign, 
  PackageSearch,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  CheckCircle,
  X
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip 
} from 'recharts';
import { useInventory } from '../context/InventoryContext';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { Link } from 'react-router-dom';

const Anomalies = () => {
  const { medicines, dispensingHistory, anomalyResults, loading } = useInventory();
  const [filter, setFilter] = useState('All');
  const [dismissedAnomalies, setDismissedAnomalies] = useState(() => JSON.parse(localStorage.getItem('mediflow_dismissed_anomalies') || '[]'));
  const [investigateModal, setInvestigateModal] = useState({ show: false, anomaly: null });

  const filteredAnomalies = useMemo(() => {
    if (loading) return [];
    let list = anomalyResults.anomalies.filter(a => !dismissedAnomalies.includes(`${a.type}_${a.medicineId || a.affectedMedicines?.[0]}`));
    
    if (filter !== 'All') {
      list = list.filter(a => a.severity === filter.toUpperCase());
    }
    
    return list;
  }, [anomalyResults, filter, dismissedAnomalies, loading]);

  const handleDismiss = (anomaly) => {
    const id = `${anomaly.type}_${anomaly.medicineId || anomaly.affectedMedicines?.[0]}`;
    const newDismissed = [...dismissedAnomalies, id];
    setDismissedAnomalies(newDismissed);
    localStorage.setItem('mediflow_dismissed_anomalies', JSON.stringify(newDismissed));
  };

  const getAnomalyIcon = (type) => {
    switch (type) {
      case 'rapid_decline': return <TrendingDown className="w-5 h-5" />;
      case 'dead_stock': return <PackageX className="w-5 h-5" />;
      case 'price_outlier': return <DollarSign className="w-5 h-5" />;
      case 'category_stockout_risk': return <AlertOctagon className="w-5 h-5" />;
      case 'expiry_mismatch': return <CalendarX className="w-5 h-5" />;
      case 'quantity_spike': return <PackageSearch className="w-5 h-5" />;
      default: return <AlertOctagon className="w-5 h-5" />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'HIGH': return 'border-l-red-500 text-red-600 bg-red-50/10';
      case 'MEDIUM': return 'border-l-amber-500 text-amber-600 bg-amber-50/10';
      case 'LOW': return 'border-l-blue-500 text-blue-600 bg-blue-50/10';
      default: return 'border-l-slate-500 text-slate-600 bg-slate-50/10';
    }
  };

  if (loading) return <div className="p-6">Scanning for anomalies...</div>;

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Anomaly Score Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 mb-8 flex flex-col lg:flex-row justify-between items-center gap-8">
        <div className="flex-1 text-center lg:text-left">
          <p className="text-slate-400 text-sm uppercase tracking-widest font-bold mb-1">Inventory Health Score</p>
          <div className="flex items-center justify-center lg:justify-start gap-4">
            <h1 className={`text-6xl font-black ${anomalyResults.anomalyScore >= 80 ? 'text-green-500' : anomalyResults.anomalyScore >= 60 ? 'text-amber-500' : 'text-red-500'}`}>
              {anomalyResults.anomalyScore}
            </h1>
            <div>
              <p className="text-slate-800 font-bold text-lg leading-tight">{filteredAnomalies.length} Active Anomalies</p>
              <p className="text-slate-400 text-xs">Across {medicines.length} medicines</p>
            </div>
          </div>
        </div>

        <div className="flex-1 w-full max-w-md">
          <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            <span>Risk Breakdown</span>
            <span>{anomalyResults.summary.total} Total</span>
          </div>
          <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
            <div className="h-full bg-red-500" style={{ width: `${(anomalyResults.summary.high / anomalyResults.summary.total) * 100}%` }} title="High Severity"></div>
            <div className="h-full bg-amber-500" style={{ width: `${(anomalyResults.summary.medium / anomalyResults.summary.total) * 100}%` }} title="Medium Severity"></div>
            <div className="h-full bg-blue-500" style={{ width: `${(anomalyResults.summary.low / anomalyResults.summary.total) * 100}%` }} title="Low Severity"></div>
          </div>
          <div className="flex justify-between mt-3">
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
              <div className="w-2 h-2 rounded-full bg-red-500"></div> HIGH: {anomalyResults.summary.high}
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
              <div className="w-2 h-2 rounded-full bg-amber-500"></div> MEDIUM: {anomalyResults.summary.medium}
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div> LOW: {anomalyResults.summary.low}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center lg:items-end gap-2">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Last scan: Just now</p>
          <Button variant="outline" className="flex items-center gap-2 bg-slate-50 border-slate-200">
            <RefreshCw className="w-4 h-4" />
            <span>Rescan Inventory</span>
          </Button>
        </div>
      </div>

      {/* Anomaly Type Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 mb-8">
        {[
          { label: 'Rapid Decline', count: anomalyResults.summary.rapidDecline, icon: TrendingDown, color: 'red' },
          { label: 'Dead Stock', count: anomalyResults.summary.deadStock, icon: PackageX, color: 'purple' },
          { label: 'Category Risk', count: anomalyResults.summary.categoryRisk, icon: AlertOctagon, color: 'orange' },
          { label: 'Expiry Mismatch', count: anomalyResults.summary.expiryMismatch, icon: CalendarX, color: 'red' },
          { label: 'Price Outliers', count: anomalyResults.summary.priceOutlier, icon: DollarSign, color: 'blue' }
        ].map((type) => (
          <div key={type.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-${type.color}-50 text-${type.color}-500`}>
              <type.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-800 leading-none">{type.count}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{type.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Anomaly Feed */}
      <div className="mb-6 flex justify-between items-center">
        <div className="flex items-center bg-white p-1 rounded-xl shadow-sm border border-slate-100">
          {['All', 'High', 'Medium', 'Low'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === s ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {s}
            </button>
          ))}
        </div>
        <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 focus:outline-none">
          <option>All Types</option>
          <option>Rapid Stock Decline</option>
          <option>Dead Stock Risk</option>
          <option>Price Outliers</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredAnomalies.length > 0 ? (
          filteredAnomalies.map((anomaly, idx) => (
            <div 
              key={`${anomaly.type}_${idx}`} 
              className={`bg-white rounded-2xl shadow-sm border border-slate-100 border-l-4 p-6 hover:shadow-md transition-all group ${getSeverityColor(anomaly.severity)}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-full bg-white shadow-sm border border-slate-50`}>
                    {getAnomalyIcon(anomaly.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={anomaly.severity === 'HIGH' ? 'danger' : anomaly.severity === 'MEDIUM' ? 'warning' : 'info'} size="sm" className="font-black text-[10px]">
                        {anomaly.severity}
                      </Badge>
                      <h3 className="font-bold text-slate-800">{anomaly.medicineName || 'Multiple Medicines'}</h3>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Detected Just Now</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleDismiss(anomaly)}
                  className="p-2 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-slate-700 text-sm font-medium mb-4">{anomaly.message}</p>

              {anomaly.evidence && (
                <div className="bg-slate-50/50 rounded-xl px-5 py-3 flex flex-wrap gap-y-2 items-center mb-4 border border-slate-100/50">
                  {Object.entries(anomaly.evidence).map(([label, value], i) => (
                    <React.Fragment key={label}>
                      {i > 0 && <div className="h-4 w-px bg-slate-200 mx-4 hidden md:block"></div>}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}:</span>
                        <span className="text-xs font-black text-slate-700">{value}</span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              )}

              {(anomaly.type === 'rapid_decline' || anomaly.type === 'dead_stock') && (
                <div className="h-16 w-full mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dispensingHistory.find(h => h.medicineId === anomaly.medicineId)?.history.slice(-14) || []}>
                      <Line 
                        type="monotone" 
                        dataKey="units" 
                        stroke={anomaly.type === 'rapid_decline' ? '#ef4444' : '#94a3b8'} 
                        strokeWidth={2} 
                        dot={false} 
                      />
                      <RechartsTooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                        labelStyle={{ display: 'none' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-slate-500 hover:bg-slate-50 border-slate-100"
                  onClick={() => handleDismiss(anomaly)}
                >
                  Dismiss
                </Button>
                <Link to={anomaly.medicineId ? `/inventory?search=${anomaly.medicineName}` : '/inventory'}>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-blue-600 border-blue-100 hover:bg-blue-50 flex items-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    Investigate
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-amber-600 border-amber-100 hover:bg-amber-50 flex items-center gap-2"
                >
                  <Tag className="w-4 h-4" />
                  Mark as Known Issue
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-2xl p-20 border border-slate-100 text-center">
            <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Inventory is Healthy</h3>
            <p className="text-slate-500 text-sm max-w-xs mx-auto">No anomalies detected at the moment. Your inventory patterns appear normal.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Anomalies;
