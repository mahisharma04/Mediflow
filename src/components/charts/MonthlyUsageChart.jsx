import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format, subMonths } from 'date-fns';

const MonthlyUsageChart = ({ height = 220, showAverage = false }) => {
  const data = [
    { name: format(subMonths(new Date(), 6), 'MMM'), units: 3800 },
    { name: format(subMonths(new Date(), 5), 'MMM'), units: 3400 },
    { name: format(subMonths(new Date(), 4), 'MMM'), units: 4500 },
    { name: format(subMonths(new Date(), 3), 'MMM'), units: 4700 },
    { name: format(subMonths(new Date(), 2), 'MMM'), units: 4200 },
    { name: format(subMonths(new Date(), 1), 'MMM'), units: 4600 },
    { name: format(new Date(), 'MMM'), units: 3100 },
  ];

  const avg = data.reduce((acc, curr) => acc + curr.units, 0) / data.length;

  return (
    <div style={{ height: `${height}px` }} className="w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="name" 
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
            cursor={{ fill: '#f8fafc' }}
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
          {showAverage && (
            <ReferenceLine y={avg} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: 'Avg', position: 'right', fill: '#94a3b8', fontSize: 10 }} />
          )}
          <Bar 
            dataKey="units" 
            fill="#6366f1" 
            radius={[4, 4, 0, 0]} 
            barSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MonthlyUsageChart;
