import React from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const sevColor = { Extreme: '#ef4444', Severe: '#f97316', Moderate: '#eab308' };

export default function MemoryComparison({ data }) {
  if (!data) return null;

  const records = (data.records || []).sort((a, b) => a.year - b.year);
  const chartData = records.map((r) => ({
    year: r.year,
    temp: r.max_temp,
    casualties: r.casualties,
    loss: r.economic_loss_cr,
  }));

  return (
    <div className="glass rounded-2xl p-6 h-full flex flex-col">
      <h3 className="text-sm font-semibold uppercase tracking-wider opacity-70 mb-2">
        🧠 Heatwave Memory
      </h3>

      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs opacity-60">Historical Similarity:</span>
        <span className="text-sm font-bold text-orange-400">{data.historical_similarity_pct}%</span>
      </div>

      {chartData.length > 0 && (
        <div className="flex-1 min-h-[140px]">
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="year" tick={{ fontSize: 10, fill: '#aaa' }} />
              <YAxis tick={{ fontSize: 10, fill: '#aaa' }} />
              <Tooltip
                contentStyle={{ background: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: 8, fontSize: 12 }}
              />
              <Line type="monotone" dataKey="temp" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} name="Max Temp °C" />
              <Line type="monotone" dataKey="casualties" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} name="Casualties" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-3 space-y-2 max-h-36 overflow-y-auto text-xs">
        {records.map((r, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-2 rounded-lg bg-white/5 border border-white/10 flex items-start gap-2"
          >
            <span
              className="px-2 py-0.5 rounded text-[10px] font-bold text-white mt-0.5"
              style={{ backgroundColor: sevColor[r.severity] || '#888' }}
            >
              {r.year}
            </span>
            <div>
              <div className="font-semibold">{r.severity} — {r.max_temp}°C ({r.duration_days} days)</div>
              <div className="opacity-60 mt-0.5">{r.outcome}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
