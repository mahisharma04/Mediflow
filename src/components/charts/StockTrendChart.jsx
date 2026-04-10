import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';

const StockTrendChart = ({ totalUnits }) => {
  const data = useMemo(() => {
    // Generate 7 days of data points ending today
    const points = [];
    const seed = totalUnits || 15000;
    
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayLabel = format(date, 'MMM d');
      
      // Last point is actual current total
      if (i === 0) {
        points.push({ date: dayLabel, units: seed });
      } else {
        // Vary by ±150-300 per day
        const variation = (Math.floor(Math.random() * 150) + 150) * (Math.random() > 0.5 ? 1 : -1);
        const val = Math.max(0, seed - (i * variation));
        points.push({ date: dayLabel, units: val });
      }
    }
    return points;
  }, [totalUnits]);

  return (
    <div className="h-[220px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="date" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#94a3b8', fontSize: 10 }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            tickFormatter={(value) => value >= 1000 ? `${(value/1000).toFixed(0)}k` : value}
          />
          <Tooltip 
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-white rounded-xl shadow-lg border border-slate-100 px-4 py-3">
                    <p className="text-xs text-slate-500 mb-1">{label}</p>
                    <p className="text-sm font-bold text-slate-800">{payload[0].value.toLocaleString()} Units</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Line 
            type="monotone" 
            dataKey="units" 
            stroke="#2563eb" 
            strokeWidth={2.5} 
            dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StockTrendChart;
