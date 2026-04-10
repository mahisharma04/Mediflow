import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const CATEGORY_COLORS = {
  Analgesics: '#6366f1',
  Antibiotics: '#3b82f6',
  Cardiovascular: '#06b6d4',
  Antidiabetics: '#f59e0b',
  Gastrointestinal: '#ef4444',
  Corticosteroids: '#8b5cf6',
  Antihistamines: '#10b981',
  Antidepressants: '#f97316',
  Respiratory: '#14b8a6',
  Anticoagulants: '#ec4899',
};

const CategoryPieChart = ({ medicines }) => {
  const data = useMemo(() => {
    const categories = medicines.reduce((acc, med) => {
      acc[med.category] = (acc[med.category] || 0) + med.quantity;
      return acc;
    }, {});

    const total = Object.values(categories).reduce((acc, val) => acc + val, 0);

    return Object.entries(categories)
      .map(([name, value]) => ({
        name,
        value,
        percent: ((value / total) * 100).toFixed(1) + '%'
      }))
      .sort((a, b) => b.value - a.value);
  }, [medicines]);

  return (
    <div className="h-[300px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#cbd5e1'} />
            ))}
          </Pie>
          <Tooltip 
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const { name, value, percent } = payload[0].payload;
                return (
                  <div className="bg-white rounded-xl shadow-lg border border-slate-100 px-4 py-3">
                    <p className="text-sm font-bold text-slate-800 mb-1">{name}</p>
                    <p className="text-xs text-slate-500">{value.toLocaleString()} Units ({percent})</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={60} 
            iconType="rect" 
            iconSize={10} 
            formatter={(value) => <span className="text-xs text-slate-600 font-medium">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CategoryPieChart;
