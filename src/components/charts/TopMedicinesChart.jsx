import React from 'react';

const TopMedicinesChart = ({ medicines }) => {
  const maxQuantity = Math.max(...medicines.map(m => m.quantity), 1);

  return (
    <div className="space-y-5 mt-6">
      {medicines.map((med, index) => (
        <div key={med.id}>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-sm font-medium text-slate-700">{med.name}</span>
            <span className="text-sm text-slate-500 font-semibold">{med.quantity.toLocaleString()}</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-blue-500 h-full rounded-full transition-all duration-700 ease-out"
              style={{ width: `${(med.quantity / maxQuantity) * 100}%` }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TopMedicinesChart;
