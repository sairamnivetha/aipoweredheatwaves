import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function EconomicImpact({ data }) {
  if (!data) return null;

  const chartData = [
    { name: 'Work Hrs Lost', value: data.work_hours_lost_pct, color: '#ef4444' },
    { name: 'Energy Surge', value: data.energy_demand_surge_pct, color: '#f97316' },
    { name: 'Healthcare Load', value: data.healthcare_load_increase_pct, color: '#eab308' },
  ];

  return (
    <div className="glass rounded-2xl p-6 h-full flex flex-col">
      <h3 className="text-sm font-semibold uppercase tracking-wider opacity-70 mb-4">
        💰 Economic Impact
      </h3>

      <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <div className="text-xs opacity-60">Daily Loss</div>
          <div className="text-xl font-bold text-red-400">₹{data.estimated_daily_loss_crores} Cr</div>
        </div>
        <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/20">
          <div className="text-xs opacity-60">Weekly Projection</div>
          <div className="text-xl font-bold text-orange-400">₹{data.weekly_projection_crores} Cr</div>
        </div>
      </div>

      <div className="flex-1">
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={chartData} margin={{ left: -10 }}>
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#aaa' }} />
            <YAxis tick={{ fontSize: 10, fill: '#aaa' }} />
            <Tooltip
              contentStyle={{ background: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: 8, fontSize: 12 }}
              formatter={(val) => [`${val.toFixed(1)}%`, 'Impact']}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {chartData.map((d, i) => (
                <Cell key={i} fill={d.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
