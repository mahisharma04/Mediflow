import React, { useState, useMemo } from 'react';
import { 
  Truck, 
  TrendingUp, 
  TrendingDown, 
  Search, 
  FileText,
  Activity,
  Award,
  Globe,
  DollarSign
} from 'lucide-react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer 
} from 'recharts';
import { useInventory } from '../context/InventoryContext';
import { computeSupplierScores } from '../utils/supplierUtils';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

const Suppliers = () => {
  const { medicines, recentActivity, loading } = useInventory();
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const supplierData = useMemo(() => {
    if (loading || !medicines.length) return [];
    return computeSupplierScores(medicines, recentActivity);
  }, [medicines, recentActivity, loading]);

  const handleViewDetails = (supplier) => {
    setSelectedSupplier(supplier);
    setDetailModalOpen(true);
  };

  const getGradeColor = (grade) => {
    switch (grade) {
      case 'A': return 'text-green-600 bg-green-50 border-green-200';
      case 'B': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'C': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'D': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-red-600 bg-red-50 border-red-200';
    }
  };

  const getGradeCircleColor = (grade) => {
    switch (grade) {
      case 'A': return 'bg-green-100 text-green-600 border-green-200';
      case 'B': return 'bg-blue-100 text-blue-600 border-blue-200';
      case 'C': return 'bg-amber-100 text-amber-600 border-amber-200';
      case 'D': return 'bg-orange-100 text-orange-600 border-orange-200';
      default: return 'bg-red-100 text-red-600 border-red-200';
    }
  };

  if (loading) return <div className="p-6">Loading suppliers...</div>;

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Supplier Reliability Scoring</h1>
          <p className="text-slate-500 text-sm">Performance analytics across {supplierData.length} suppliers</p>
        </div>
        <Button variant="outline" className="flex items-center gap-2">
          <FileText className="w-4 h-4" />
          <span>Add Supplier Note</span>
        </Button>
      </div>

      {/* Scoreboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {supplierData.slice(0, 6).map((supplier) => (
          <div 
            key={supplier.name} 
            className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-all cursor-pointer group"
            onClick={() => handleViewDetails(supplier)}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg text-slate-800 group-hover:text-blue-600 transition-colors">{supplier.name}</h3>
                <p className="text-slate-400 text-xs">{supplier.medicinesCount} medicines supplied</p>
              </div>
              <div className={`w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center ${getGradeCircleColor(supplier.grade)}`}>
                <span className="text-xl font-black leading-none">{supplier.grade}</span>
                <span className="text-[10px] font-bold opacity-70 mt-0.5">{supplier.score}</span>
              </div>
            </div>

            <div className="space-y-3 mt-6">
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  <span>Stock Health</span>
                  <span className="text-slate-600">{Math.round(100 - (supplier.stockoutRate * 2 + supplier.lowStockRate * 0.5))}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full" 
                    style={{ width: `${Math.round(100 - (supplier.stockoutRate * 2 + supplier.lowStockRate * 0.5))}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  <span>Expiry Buffer</span>
                  <span className="text-slate-600">{Math.round(Math.min(100, supplier.avgExpiryBuffer / 3.65))}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full" 
                    style={{ width: `${Math.round(Math.min(100, supplier.avgExpiryBuffer / 3.65))}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  <span>Price Consistency</span>
                  <span className="text-slate-600">{Math.round(Math.max(0, 100 - supplier.priceConsistency))}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 rounded-full" 
                    style={{ width: `${Math.round(Math.max(0, 100 - supplier.priceConsistency))}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-50 flex justify-between items-center">
              <div className="flex gap-1.5">
                <Badge variant="success" size="sm" className="px-1.5 py-0 text-[10px]">{supplier.inStockCount} In</Badge>
                <Badge variant="warning" size="sm" className="px-1.5 py-0 text-[10px]">{supplier.lowStockCount} Low</Badge>
                <Badge variant="danger" size="sm" className="px-1.5 py-0 text-[10px]">{supplier.stockoutCount} Out</Badge>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-slate-700">${supplier.totalPortfolioValue.toLocaleString()}</p>
                <p className="text-[10px] text-slate-400 uppercase tracking-tighter">Portfolio Value</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50">
          <h2 className="text-lg font-bold text-slate-800">Detailed Supplier Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4 text-center">Grade</th>
                <th className="px-6 py-4 text-center">Score</th>
                <th className="px-6 py-4 text-center">Medicines</th>
                <th className="px-6 py-4 text-center">In Stock</th>
                <th className="px-6 py-4 text-center">Low Stock</th>
                <th className="px-6 py-4 text-center">Out of Stock</th>
                <th className="px-6 py-4 text-center">Avg Expiry</th>
                <th className="px-6 py-4 text-center">Portfolio Value</th>
                <th className="px-6 py-4 text-center">Trend</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {supplierData.map((supplier) => (
                <tr key={supplier.name} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-bold text-slate-800">{supplier.name}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getGradeColor(supplier.grade)}`}>
                      {supplier.grade}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center">
                      <span className="font-bold text-slate-700">{supplier.score}/100</span>
                      <div className="w-16 h-1 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${supplier.score >= 80 ? 'bg-green-500' : supplier.score >= 60 ? 'bg-blue-500' : 'bg-amber-500'}`}
                          style={{ width: `${supplier.score}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center font-medium text-slate-600">{supplier.medicinesCount}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-green-600 font-medium">{supplier.inStockCount}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-amber-600 font-medium">{supplier.lowStockCount}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-red-600 font-medium">{supplier.stockoutCount}</span>
                  </td>
                  <td className="px-6 py-4 text-center text-slate-500">
                    {Math.round(supplier.avgExpiryBuffer)} days
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-slate-700">
                    ${supplier.totalPortfolioValue.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {supplier.trend === 'up' ? (
                      <TrendingUp className="w-4 h-4 text-green-500 mx-auto" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-500 mx-auto" />
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleViewDetails(supplier)}
                      className="text-blue-600 font-semibold hover:underline"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Supplier Detail Modal */}
      {detailModalOpen && selectedSupplier && (
        <Modal 
          isOpen={detailModalOpen} 
          onClose={() => setDetailModalOpen(false)}
          title={`Supplier Profile: ${selectedSupplier.name}`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black border-2 ${getGradeCircleColor(selectedSupplier.grade)}`}>
                  {selectedSupplier.grade}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">{selectedSupplier.name}</h2>
                  <p className="text-slate-500 text-sm">Overall Reliability Score: <span className="font-bold text-blue-600">{selectedSupplier.score}/100</span></p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-slate-800">${selectedSupplier.totalPortfolioValue.toLocaleString()}</p>
                <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Portfolio Value</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                    { subject: 'Stock Health', A: 100 - (selectedSupplier.stockoutRate * 2 + selectedSupplier.lowStockRate * 0.5), fullMark: 100 },
                    { subject: 'Expiry Mgmt', A: Math.min(100, selectedSupplier.avgExpiryBuffer / 3.65), fullMark: 100 },
                    { subject: 'Price Consistency', A: Math.max(0, 100 - selectedSupplier.priceConsistency), fullMark: 100 },
                    { subject: 'Portfolio Diversity', A: Math.min(100, selectedSupplier.portfolioDiversity * 20), fullMark: 100 },
                    { subject: 'Reliability', A: selectedSupplier.score, fullMark: 100 },
                  ]}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name={selectedSupplier.name}
                      dataKey="A"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.4}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Medicines</p>
                  <p className="text-xl font-bold text-slate-800">{selectedSupplier.medicinesCount}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Stockout Rate</p>
                  <p className="text-xl font-bold text-red-600">{selectedSupplier.stockoutRate.toFixed(1)}%</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl col-span-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Categories Supplied</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedSupplier.categoriesSupplied.map(cat => (
                      <span key={cat} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-medium text-slate-600">{cat}</span>
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Avg Expiry</p>
                  <p className="text-lg font-bold text-slate-800">{Math.round(selectedSupplier.avgExpiryBuffer)} days</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Price Stability</p>
                  <p className="text-lg font-bold text-slate-800">{Math.round(100 - selectedSupplier.priceConsistency)}%</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button className="flex-1 bg-blue-600" onClick={() => setDetailModalOpen(false)}>Close Profile</Button>
              <Button variant="outline" className="flex-1 border-slate-200">Download Report</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Suppliers;
