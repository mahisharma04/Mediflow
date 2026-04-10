import React, { useState, useRef } from 'react';
import { Bell, AlertTriangle, XCircle, User, LogOut, Settings } from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import { useClickOutside } from '../../hooks/useClickOutside';
import { formatFullDate } from '../../utils/dateUtils';
import { Link } from 'react-router-dom';

const TopBar = ({ title }) => {
  const { computedStats, medicines } = useInventory();
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  const notificationRef = useRef(null);
  const userMenuRef = useRef(null);

  useClickOutside(notificationRef, () => setShowNotifications(false));
  useClickOutside(userMenuRef, () => setShowUserMenu(false));

  const alertCount = computedStats.lowStockCount + computedStats.outOfStockCount;
  const alertMedicines = medicines.filter(m => m.status !== 'In Stock').slice(0, 5);

  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-white border-b border-slate-100 z-20 px-6 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-bold text-slate-800">{title}</h2>
        <p className="text-slate-400 text-xs">{formatFullDate()}</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {alertCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center font-bold">
                {alertCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute top-12 right-0 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-scale-in origin-top-right">
              <div className="px-4 py-3 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <span className="font-semibold text-sm text-slate-800">Alerts</span>
                <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{alertCount} notifications</span>
              </div>
              
              <div className="max-h-80 overflow-y-auto">
                {alertMedicines.length > 0 ? (
                  alertMedicines.map(med => (
                    <div key={med.id} className="flex gap-3 p-3 hover:bg-slate-50 border-b border-slate-50 transition-colors">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${med.status === 'Low Stock' ? 'bg-amber-50 text-amber-500' : 'bg-red-50 text-red-500'}`}>
                        {med.status === 'Low Stock' ? <AlertTriangle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{med.name}</p>
                        <p className="text-slate-500 text-xs">Quantity: {med.quantity} {med.unit}</p>
                      </div>
                      <div className={`text-[10px] font-medium px-2 py-0.5 rounded-full self-center ${med.status === 'Low Stock' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                        {med.status}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center">
                    <p className="text-slate-400 text-sm">No critical alerts</p>
                  </div>
                )}
              </div>

              <Link to="/inventory" className="block text-center py-3 text-blue-600 text-xs font-semibold border-t border-slate-50 hover:bg-slate-50">
                View All in Inventory →
              </Link>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative" ref={userMenuRef}>
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-50 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-xs">
              {user?.name?.charAt(0) || 'A'}
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute top-12 right-0 w-48 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-scale-in origin-top-right">
              <div className="p-3 border-b border-slate-50">
                <p className="text-sm font-bold text-slate-800 truncate">{user?.name || 'Admin'}</p>
                <p className="text-slate-500 text-xs truncate">{user?.email}</p>
              </div>
              <div className="p-1">
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
                  <User className="w-4 h-4" />
                  <span>Profile</span>
                </button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-400 cursor-not-allowed rounded-lg">
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                  <span className="ml-auto text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-400">Soon</span>
                </button>
                <div className="h-px bg-slate-100 my-1 mx-2"></div>
                <button 
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
