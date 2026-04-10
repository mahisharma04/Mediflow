import React from 'react';

const Badge = ({ children, status }) => {
  const getStatusStyles = () => {
    switch (status) {
      case 'In Stock':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'Low Stock':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Out of Stock':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${getStatusStyles()}`}>
      {children || status}
    </span>
  );
};

export default Badge;
