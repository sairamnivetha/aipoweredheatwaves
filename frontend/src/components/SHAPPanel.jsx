import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';
import { fetchExplain } from '../api';

export default function SHAPPanel({ city }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!city) return;
    setLoading(true);
    fetchExplain(city)
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [city]);

  if (loading) {
    return (
      <div className="glass rounded-2xl p-6 h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-orange-500" />
      </div>
    );
  }

  if (!data) return null;

  const chartData = (data.top_contributors || []).map((c) => ({
    name: c.feature.replace(/_/g, ' '),
    value: Math.abs(c.shap_value),
    raw: c.shap_value,
  }));

  return (
    <div className="glass rounded-2xl p-6 h-full flex flex-col">
      <h3 className="text-sm font-semibold uppercase tracking-wider opacity-70 mb-4">
        🧠 AI Explainability (SHAP)
      </h3>

      <div className="flex-1">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
            <XAxis type="number" tick={{ fontSize: 10, fill: '#aaa' }} />
            <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 10, fill: '#aaa' }} />
            <Tooltip
              contentStyle={{ background: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: 8, fontSize: 12 }}
              formatter={(val, _, entry) => [
                `${entry.payload.raw > 0 ? '+' : ''}${entry.payload.raw.toFixed(4)}`,
                'SHAP Value',
              ]}
            />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {chartData.map((d, i) => (
                <Cell key={i} fill={d.raw > 0 ? '#ef4444' : '#3b82f6'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 text-xs opacity-60">
        <span className="inline-block w-3 h-3 rounded-sm bg-red-500 mr-1" /> Increases risk
        <span className="inline-block w-3 h-3 rounded-sm bg-blue-500 ml-3 mr-1" /> Decreases risk
      </div>
    </div>
  );
}
