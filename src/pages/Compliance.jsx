import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw, 
  CalendarX, 
  XOctagon, 
  Thermometer, 
  ShieldAlert, 
  HeartPulse, 
  Syringe, 
  Network, 
  Activity,
  ExternalLink
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { getComplianceStatus } from '../utils/complianceUtils';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { Link } from 'react-router-dom';

const Compliance = () => {
  const { medicines, complianceResults, loading } = useInventory();
  const [ackModal, setAckModal] = useState({ show: false, rule: null, medicine: null });
  const [acks, setAcks] = useState(() => JSON.parse(localStorage.getItem('mediflow_compliance_acks') || '{}'));

  const status = useMemo(() => {
    if (loading) return null;
    return getComplianceStatus(complianceResults.summary.complianceScore);
  }, [complianceResults, loading]);

  const handleAcknowledge = (rule, med) => {
    setAckModal({ show: true, rule, medicine: med });
  };

  const confirmAck = (note, resolved) => {
    const key = `${ackModal.rule.id}_${ackModal.medicine.id}`;
    const newAcks = {
      ...acks,
      [key]: {
        ackedBy: 'Admin',
        ackedAt: new Date().toISOString(),
        note,
        resolved
      }
    };
    setAcks(newAcks);
    localStorage.setItem('mediflow_compliance_acks', JSON.stringify(newAcks));
    setAckModal({ show: false, rule: null, medicine: null });
  };

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'CalendarX': return <CalendarX className="w-5 h-5" />;
      case 'XOctagon': return <XOctagon className="w-5 h-5" />;
      case 'Thermometer': return <Thermometer className="w-5 h-5" />;
      case 'ShieldAlert': return <ShieldAlert className="w-5 h-5" />;
      case 'HeartPulse': return <HeartPulse className="w-5 h-5" />;
      case 'Syringe': return <Syringe className="w-5 h-5" />;
      case 'Network': return <Network className="w-5 h-5" />;
      case 'Activity': return <Activity className="w-5 h-5" />;
      default: return <ShieldCheck className="w-5 h-5" />;
    }
  };

  if (loading) return <div className="p-6">Loading compliance data...</div>;

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Compliance Score Header */}
      <div className={`rounded-3xl p-8 mb-8 text-white shadow-lg overflow-hidden relative ${status?.bg}`}>
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-60 h-60 bg-black/10 rounded-full blur-2xl"></div>
        
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-center gap-8">
          <div className="flex-1 text-center lg:text-left">
            <p className="text-white/70 text-sm uppercase tracking-widest font-bold mb-1">Compliance Status</p>
            <h1 className="text-4xl lg:text-5xl font-black mb-3">{status?.label}</h1>
            <div className="flex items-center justify-center lg:justify-start gap-4">
              <p className="text-white/80 text-sm flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Last checked: Just now
              </p>
              <button className="bg-white/20 hover:bg-white/30 p-1.5 rounded-lg transition-colors">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="80"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-white/20"
              />
              <circle
                cx="96"
                cy="96"
                r="80"
                stroke="white"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={502.6}
                strokeDashoffset={502.6 * (1 - complianceResults.summary.complianceScore / 100)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-5xl font-black">{complianceResults.summary.complianceScore}</span>
              <span className="text-xs font-bold opacity-70">/ 100</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 flex-1">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
              <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-1">Total Rules</p>
              <p className="text-2xl font-bold">{complianceResults.summary.totalChecks}</p>
            </div>
            <div className="bg-red-500/20 backdrop-blur-md rounded-2xl p-4 border border-red-500/20">
              <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-1">Violations</p>
              <p className="text-2xl font-bold text-red-100">{complianceResults.summary.violations}</p>
            </div>
            <div className="bg-amber-500/20 backdrop-blur-md rounded-2xl p-4 border border-amber-500/20">
              <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-1">Warnings</p>
              <p className="text-2xl font-bold text-amber-100">{complianceResults.summary.warnings}</p>
            </div>
            <div className="bg-green-500/20 backdrop-blur-md rounded-2xl p-4 border border-green-500/20">
              <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-1">Passed</p>
              <p className="text-2xl font-bold text-green-100">{complianceResults.summary.passed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Violations */}
      {complianceResults.violations.length > 0 && (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-800">Active Violations</h2>
              <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">
                {complianceResults.violations.length}
              </span>
            </div>
            <button className="text-blue-600 text-sm font-semibold hover:underline">Acknowledge All</button>
          </div>

          <div className="space-y-4">
            {complianceResults.violations.map((v) => (
              <div key={v.id} className="bg-white border-l-4 border-red-500 rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <Badge variant="danger" size="sm" className="font-black uppercase tracking-tighter">CRITICAL</Badge>
                    <h3 className="font-bold text-slate-800">{v.name}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded uppercase tracking-widest">{v.category}</span>
                    <span className="text-[10px] text-slate-300 font-mono">{v.id}</span>
                  </div>
                </div>

                <p className="text-slate-600 text-sm mb-4">{v.description}</p>

                <div className="mb-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Affected Medicines:</p>
                  <div className="flex flex-wrap gap-2">
                    {v.affected.map(med => (
                      <Link 
                        to={`/inventory?search=${med.name}`} 
                        key={med.id} 
                        className="flex items-center gap-2 px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                      >
                        <div className={`w-1.5 h-1.5 rounded-full ${med.status === 'Out of Stock' ? 'bg-red-500' : 'bg-amber-500'}`}></div>
                        {med.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="bg-red-50 rounded-xl p-4 flex gap-3 mb-6 border border-red-100/50">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-red-800 uppercase tracking-wider">Required Action:</p>
                    <p className="text-sm text-red-700">{v.requiredAction}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-amber-200 text-amber-700 hover:bg-amber-50 flex items-center gap-2"
                    onClick={() => handleAcknowledge(v, v.affected[0])}
                  >
                    <CheckCircle className="w-4 h-4" />
                    Acknowledge
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-blue-200 text-blue-600 hover:bg-blue-50 flex items-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View in Inventory
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warnings Section */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-lg font-bold text-slate-800">Compliance Warnings</h2>
          <span className="bg-amber-100 text-amber-600 text-xs font-bold px-2 py-0.5 rounded-full">
            {complianceResults.warnings.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {complianceResults.warnings.map((w) => (
            <div key={w.id} className="bg-white border border-slate-100 border-l-4 border-l-amber-500 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <Badge variant="warning" size="sm" className="font-bold text-[10px]">{w.severity}</Badge>
                  <h3 className="font-bold text-slate-800 text-sm">{w.name}</h3>
                </div>
                {getIcon(w.icon)}
              </div>
              <p className="text-slate-500 text-xs mb-3 line-clamp-2">{w.description}</p>
              <div className="flex flex-wrap gap-1 mb-3">
                {w.affected.slice(0, 3).map(med => (
                  <span key={med.id} className="text-[10px] px-1.5 py-0.5 bg-slate-50 rounded text-slate-500">{med.name}</span>
                ))}
                {w.affected.length > 3 && <span className="text-[10px] px-1.5 py-0.5 text-slate-400">+{w.affected.length - 3} more</span>}
              </div>
              <button className="text-blue-600 text-xs font-bold hover:underline flex items-center gap-1">
                View & Acknowledge
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Rules Overview Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50">
          <h2 className="text-lg font-bold text-slate-800">All Compliance Rules</h2>
          <p className="text-slate-500 text-sm">{complianceResults.summary.passed} of {complianceResults.summary.totalChecks} rules currently passing</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-4">Rule</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4 text-center">Severity</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Affected</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {[...complianceResults.violations, ...complianceResults.warnings, ...complianceResults.passed].map((rule) => {
                const isTriggered = rule.affected && rule.affected.length > 0;
                return (
                  <tr key={rule.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded-lg ${isTriggered ? (rule.severity === 'CRITICAL' ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-500') : 'bg-green-50 text-green-500'}`}>
                          {getIcon(rule.icon)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{rule.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{rule.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-500 font-medium">{rule.category}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge variant={rule.severity === 'CRITICAL' ? 'danger' : rule.severity === 'HIGH' ? 'warning' : 'info'} size="sm">
                        {rule.severity}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {isTriggered ? (
                        <span className="flex items-center justify-center gap-1.5 text-red-500 font-bold">
                          <XOctagon className="w-4 h-4" />
                          Triggered
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-1.5 text-green-500 font-bold">
                          <CheckCircle className="w-4 h-4" />
                          Passing
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="font-bold text-slate-700">{rule.affected?.length || 0}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-slate-400 hover:text-blue-600 transition-colors">
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Acknowledge Modal */}
      {ackModal.show && (
        <Modal 
          isOpen={ackModal.show} 
          onClose={() => setAckModal({ show: false, rule: null, medicine: null })}
          title="Acknowledge Violation"
        >
          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Rule</p>
              <p className="font-bold text-slate-800">{ackModal.rule.name}</p>
              <p className="text-xs text-slate-500 mt-1">{ackModal.rule.description}</p>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Add a note (optional)</label>
              <textarea 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:outline-none min-h-[100px]"
                placeholder="e.g. Order already placed, expecting delivery tomorrow..."
              />
            </div>

            <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
              <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              <span className="text-sm font-medium text-slate-700">Mark as Resolved</span>
            </label>

            <div className="flex gap-3 pt-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setAckModal({ show: false, rule: null, medicine: null })}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                onClick={() => confirmAck('', false)}
              >
                Acknowledge
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Compliance;
