import React, { useState, useMemo } from 'react';
import { Search, Plus, Filter, Edit, Trash, Package, X, AlertTriangle } from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { formatCurrency } from '../utils/helpers';
import { formatDate, getDaysUntilExpiry } from '../utils/dateUtils';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';

const CATEGORY_DOT_COLORS = {
  Analgesics: 'bg-indigo-500',
  Antibiotics: 'bg-blue-500',
  Cardiovascular: 'bg-cyan-500',
  Antidiabetics: 'bg-amber-500',
  Gastrointestinal: 'bg-red-500',
  Corticosteroids: 'bg-purple-500',
  Antihistamines: 'bg-emerald-500',
  Antidepressants: 'bg-orange-500',
  Respiratory: 'bg-teal-500',
  Anticoagulants: 'bg-pink-500',
};

const CATEGORIES = [
  'Analgesics', 'Antibiotics', 'Antidiabetics', 'Antihistamines',
  'Antidepressants', 'Anticoagulants', 'Cardiovascular', 'Corticosteroids',
  'Gastrointestinal', 'Respiratory'
];

const UNITS = ['Tablets', 'Capsules', 'Inhalers', 'Vials', 'Syrup', 'Injections', 'Patches', 'Drops'];

const Inventory = () => {
  const { medicines, addMedicine, updateMedicine, deleteMedicine } = useInventory();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('All Status');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [medicineToDelete, setMedicineToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name: '', category: '', unit: '', quantity: 0, price: 0, 
    expiry: '', supplier: '', batchNumber: '', description: ''
  });

  const [errors, setErrors] = useState({});

  const filteredMedicines = useMemo(() => {
    return medicines.filter(med => {
      const matchesSearch = 
        med.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        med.category.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        med.supplier.toLowerCase().includes(debouncedSearch.toLowerCase());
      
      const matchesCategory = categoryFilter === 'All Categories' || med.category === categoryFilter;
      const matchesStatus = statusFilter === 'All Status' || med.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [medicines, debouncedSearch, categoryFilter, statusFilter]);

  const handleOpenModal = (med = null) => {
    if (med) {
      setEditingMedicine(med);
      setFormData({ ...med });
    } else {
      setEditingMedicine(null);
      setFormData({
        name: '', category: CATEGORIES[0], unit: UNITS[0], quantity: 0, 
        price: 0, expiry: '', supplier: '', batchNumber: '', description: ''
      });
    }
    setErrors({});
    setIsModalOpen(true);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Medicine name is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.unit) newErrors.unit = 'Unit is required';
    if (formData.quantity < 0) newErrors.quantity = 'Quantity cannot be negative';
    if (formData.price < 0) newErrors.price = 'Price cannot be negative';
    if (!formData.expiry) newErrors.expiry = 'Expiry date is required';
    if (!formData.supplier) newErrors.supplier = 'Supplier is required';
    if (!formData.batchNumber) newErrors.batchNumber = 'Batch number is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingMedicine) {
      updateMedicine(editingMedicine.id, formData);
      showToast(`${formData.name} updated successfully`, 'success');
    } else {
      addMedicine(formData);
      showToast(`${formData.name} added to inventory`, 'success');
    }
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (medicineToDelete) {
      deleteMedicine(medicineToDelete.id);
      showToast(`${medicineToDelete.name} deleted`, 'info');
      setMedicineToDelete(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Control Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative flex-1 max-w-xl w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-base pl-10 pr-10"
            placeholder="Search by name, category, or supplier..."
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input-base w-auto min-w-[160px] py-2"
          >
            <option>All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>

          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-base w-auto min-w-[140px] py-2"
          >
            <option>All Status</option>
            <option>In Stock</option>
            <option>Low Stock</option>
            <option>Out of Stock</option>
          </select>

          <Button onClick={() => handleOpenModal()} className="whitespace-nowrap">
            <Plus className="h-4 w-4" />
            Add Medicine
          </Button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Medicine</th>
                <th className="px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</th>
                <th className="px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Quantity</th>
                <th className="px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Price</th>
                <th className="px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Expiry</th>
                <th className="px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Supplier</th>
                <th className="px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredMedicines.length > 0 ? (
                filteredMedicines.map((med) => (
                  <tr key={med.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-800">{med.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{med.batchNumber}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${CATEGORY_DOT_COLORS[med.category] || 'bg-slate-400'}`}></div>
                        <span className="text-sm text-slate-600">{med.category}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className={`text-sm ${
                        med.status === 'Low Stock' ? 'text-amber-600 font-bold' : 
                        med.status === 'Out of Stock' ? 'text-red-400 line-through' : 'text-slate-700'
                      }`}>
                        {med.quantity} {med.unit}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-sm text-slate-600">
                        {formatCurrency(med.price)}
                        <span className="text-[10px] text-slate-400 block">per unit</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col">
                        <span className={`text-sm font-medium ${
                          getDaysUntilExpiry(med.expiry) <= 30 ? 'text-red-500' :
                          getDaysUntilExpiry(med.expiry) <= 60 ? 'text-amber-500' : 'text-slate-600'
                        }`}>
                          {formatDate(med.expiry)}
                        </span>
                        {getDaysUntilExpiry(med.expiry) <= 60 && (
                          <span className="text-[10px] font-bold uppercase tracking-tighter">Expiring soon</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">{med.supplier}</td>
                    <td className="px-5 py-4">
                      <Badge status={med.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => handleOpenModal(med)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded-lg hover:bg-blue-50 transition-all"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <div className="w-px h-4 bg-slate-200"></div>
                        <button 
                          onClick={() => { setMedicineToDelete(med); setIsDeleteOpen(true); }}
                          className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50 transition-all"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-5 py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <Package className="w-16 h-16 mb-4 opacity-10" />
                      <h3 className="text-lg font-semibold text-slate-500">No medicines found</h3>
                      <p className="text-sm">Try adjusting your search or filters to find what you're looking for.</p>
                      <Button variant="outline" className="mt-6" onClick={() => { setSearchTerm(''); setCategoryFilter('All Categories'); setStatusFilter('All Status'); }}>
                        Clear all filters
                      </Button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-4 border-t border-slate-50 flex justify-between items-center bg-slate-50/30">
          <p className="text-sm text-slate-500 font-medium">
            Showing <span className="text-slate-800 font-bold">{filteredMedicines.length}</span> of <span className="text-slate-800 font-bold">{medicines.length}</span> medicines
          </p>
          <div className="flex gap-2">
            <Button variant="outline" className="py-1.5 text-xs px-3" disabled>Previous</Button>
            <Button variant="outline" className="py-1.5 text-xs px-3" disabled>Next</Button>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingMedicine ? 'Edit Medicine' : 'Add New Medicine'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Medicine Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className={`input-base ${errors.name ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                placeholder="e.g. Amoxicillin 500mg"
              />
              {errors.name && <p className="text-[10px] text-red-500 font-bold uppercase">{errors.name}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Category <span className="text-red-500">*</span></label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="input-base"
              >
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Unit Type <span className="text-red-500">*</span></label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({...formData, unit: e.target.value})}
                className="input-base"
              >
                {UNITS.map(u => <option key={u}>{u}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Quantity <span className="text-red-500">*</span></label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                className="input-base"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Price per Unit (USD) <span className="text-red-500">*</span></label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
                className="input-base"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Expiry Date <span className="text-red-500">*</span></label>
              <input
                type="date"
                value={formData.expiry}
                onChange={(e) => setFormData({...formData, expiry: e.target.value})}
                className="input-base"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Supplier <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                className="input-base"
                placeholder="e.g. PharmaCorp"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Batch Number <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.batchNumber}
                onChange={(e) => setFormData({...formData, batchNumber: e.target.value})}
                className="input-base"
                placeholder="e.g. BATCH-2024-001"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="input-base min-h-[80px]"
                placeholder="Short description of the medicine..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">
              {editingMedicine ? 'Save Changes' : 'Add Medicine'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog 
        isOpen={isDeleteOpen}
        onClose={() => { setIsDeleteOpen(false); setMedicineToDelete(null); }}
        onConfirm={handleDelete}
        title="Delete Medicine"
        message={`Are you sure you want to delete ${medicineToDelete?.name}? This action cannot be undone.`}
      />
    </div>
  );
};

export default Inventory;
