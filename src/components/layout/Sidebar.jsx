import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  BarChart3, 
  Sparkles, 
  LogOut, 
  TrendingUp, 
  CalendarClock, 
  Truck, 
  ShieldCheck, 
  AlertOctagon 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useInventory } from '../../context/InventoryContext';
import { getDaysUntilStockout } from '../../utils/forecastUtils';
import { daysBetween } from '../../utils/dateUtils';

const Sidebar = ({ onOpenChat }) => {
  const { user, logout } = useAuth();
  const { medicines, dispensingHistory, complianceResults, anomalyResults } = useInventory();
  const location = useLocation();

  const getBadgeCount = (label) => {
    switch (label) {
      case "Forecasting":
        return medicines.filter(m => {
          const history = dispensingHistory.find(h => h.medicineId === m.id)?.history || [];
          return getDaysUntilStockout(m.quantity, history) < 14;
        }).length;
      case "Expiry Planner":
        return medicines.filter(m => daysBetween(new Date(), m.expiry) <= 30).length;
      case "Compliance":
        return complianceResults?.summary?.violations || 0;
      case "Anomalies":
        return anomalyResults?.summary?.high || 0;
      default:
        return 0;
    }
  };

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Inventory", icon: Package, path: "/inventory" },
    { label: "Analytics", icon: BarChart3, path: "/analytics" },
    { label: "Forecasting", icon: TrendingUp, path: "/forecasting", badgeColor: 'bg-amber-500' },
    { label: "Expiry Planner", icon: CalendarClock, path: "/expiry-planner", badgeColor: 'bg-red-500' },
    { label: "Suppliers", icon: Truck, path: "/suppliers" },
    { label: "Compliance", icon: ShieldCheck, path: "/compliance", badgeColor: 'bg-red-500' },
    { label: "Anomalies", icon: AlertOctagon, path: "/anomalies", badgeColor: 'bg-amber-500' },
    { label: "AI Assistant", icon: Sparkles, path: null, action: onOpenChat }
  ];

  return (
    <aside className="fixed left-0 top-0 w-64 h-full bg-[#0f2044] text-white z-30 flex flex-col">
      <div className="px-5 py-6 flex items-center gap-3">
        <div className="rounded-xl bg-blue-600 w-10 h-10 flex items-center justify-center">
          <span className="text-white font-bold text-lg">M</span>
        </div>
        <div>
          <h1 className="text-white font-bold text-lg leading-tight">MediFlow</h1>
          <p className="text-blue-300 text-xs">Pharma Management</p>
        </div>
      </div>

      <nav className="mt-8 px-3 flex-1">
        <p className="text-[#94a3b8] text-xs font-semibold uppercase tracking-widest px-2 mb-3">Main Menu</p>
        {navItems.map((item, index) => (
          item.path ? (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer mx-1 mb-1 text-sm font-medium transition-all duration-200 relative
                ${isActive 
                  ? 'bg-blue-600/20 text-white border-l-[3px] border-blue-400 pl-[calc(0.75rem-3px)]' 
                  : 'text-slate-400 hover:bg-white/10 hover:text-white'}
              `}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
              {getBadgeCount(item.label) > 0 && (
                <span className={`absolute top-2 right-2 w-4 h-4 rounded-full ${item.badgeColor || 'bg-blue-500'} text-white text-[10px] flex items-center justify-center font-bold`}>
                  {getBadgeCount(item.label)}
                </span>
              )}
            </NavLink>
          ) : (
            <div
              key={index}
              onClick={item.action}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer mx-1 mb-1 text-sm font-medium transition-all duration-200 text-slate-400 hover:bg-white/10 hover:text-white group relative"
            >
              <item.icon className="w-5 h-5 group-hover:text-purple-400 transition-colors" />
              <span>{item.label}</span>
              <div className="absolute inset-0 rounded-xl bg-purple-600/0 group-hover:bg-purple-600/5 transition-all duration-200"></div>
            </div>
          )
        ))}
      </nav>

      <div className="absolute bottom-0 w-full px-4 py-5 border-t border-white/10 bg-[#0f2044]">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-sm">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="overflow-hidden">
            <p className="text-white text-sm font-medium truncate">{user?.name || 'Admin'}</p>
            <p className="text-slate-400 text-xs truncate">{user?.role || 'Administrator'}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="flex items-center gap-2 text-slate-400 hover:text-red-400 text-sm transition-colors cursor-pointer px-1"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
