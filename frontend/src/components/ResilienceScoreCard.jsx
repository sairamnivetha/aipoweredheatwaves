import React from 'react';
import { motion } from 'framer-motion';

const classColors = {
  RESILIENT: '#22c55e',
  MODERATE: '#f59e0b',
  VULNERABLE: '#ef4444',
};

export default function ResilienceScoreCard({ data }) {
  if (!data) return null;

  const color = classColors[data.classification] || '#f59e0b';
  const components = data.components || {};

  return (
    <div className="glass rounded-2xl p-6 h-full flex flex-col">
      <h3 className="text-sm font-semibold uppercase tracking-wider opacity-70 mb-2">
        🌱 Climate Resilience
      </h3>

      <div className="flex items-center gap-3 mb-2">
        <motion.span
          className="text-4xl font-bold"
          style={{ color }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {data.resilience_score}
        </motion.span>
        <span className="text-sm opacity-60">/ 100</span>
      </div>

      <motion.div
        className="px-3 py-1 rounded-full text-xs font-bold text-white w-fit mb-4"
        style={{ backgroundColor: color }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: 'spring' }}
      >
        {data.classification}
      </motion.div>

      <div className="space-y-3 flex-1">
        {Object.entries(components).map(([key, val]) => (
          <div key={key}>
            <div className="flex justify-between text-xs mb-1">
              <span className="opacity-70 capitalize">{key.replace(/_/g, ' ')}</span>
              <span className="font-semibold">{val}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: val > 60 ? '#22c55e' : val > 35 ? '#f59e0b' : '#ef4444' }}
                initial={{ width: 0 }}
                animate={{ width: `${val}%` }}
                transition={{ duration: 1, delay: 0.3 }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
