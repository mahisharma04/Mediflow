import React, { useState, useEffect } from 'react';

const StatCard = ({ title, value, subtitle, sublabel, icon: Icon, colorClass, progress, isCurrency }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value) || 0;
    if (start === end) {
      setDisplayValue(value);
      return;
    }

    const duration = 600;
    const increment = end / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  const formattedValue = isCurrency 
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(displayValue)
    : displayValue.toLocaleString();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between mb-4">
        <div className={`rounded-xl p-3 ${colorClass}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="text-right">
          <h4 className="text-3xl font-bold text-slate-800">{formattedValue}</h4>
          <p className="text-slate-500 text-sm">{subtitle}</p>
        </div>
      </div>
      
      {progress !== undefined && (
        <div className="w-full bg-slate-100 rounded-full h-1.5 mb-2">
          <div 
            className="bg-blue-500 h-1.5 rounded-full transition-all duration-500" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      )}
      
      {sublabel && (
        <p className={`text-xs mt-1 ${sublabel.includes('required') || sublabel.includes('out of stock') ? 'text-red-500' : 'text-slate-400'}`}>
          {sublabel}
        </p>
      )}
    </div>
  );
};

export default StatCard;
