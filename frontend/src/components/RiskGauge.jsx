import React from 'react';
import { motion } from 'framer-motion';

const riskColors = {
  LOW: '#22c55e',
  MODERATE: '#f59e0b',
  HIGH: '#ef4444',
};

export default function RiskGauge({ prediction, impact }) {
  if (!prediction) return null;

  const prob = prediction.climate_risk_probability;
  const confidence = prediction.confidence_score;
  const riskLevel = prediction.risk_level;
  const color = riskColors[riskLevel] || '#f59e0b';

  // SVG gauge
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const percent = prob * 100;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="glass rounded-2xl p-6 h-full flex flex-col items-center">
      <h3 className="text-sm font-semibold uppercase tracking-wider opacity-70 mb-4">
        🌡️ Heatwave Risk
      </h3>

      {/* Gauge */}
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50" cy="50" r={radius}
            fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8"
          />
          <motion.circle
            cx="50" cy="50" r={radius}
            fill="none" stroke={color} strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-2xl font-bold"
            style={{ color }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            {(percent).toFixed(1)}%
          </motion.span>
          <span className="text-xs opacity-60">Risk</span>
        </div>
      </div>

      {/* Risk Badge */}
      <motion.div
        className="mt-4 px-4 py-1.5 rounded-full text-sm font-bold text-white"
        style={{ backgroundColor: color }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.7, type: 'spring' }}
      >
        {riskLevel}
      </motion.div>

      {/* Details */}
      <div className="mt-4 w-full space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="opacity-60">Confidence</span>
          <span className="font-semibold">{confidence}%</span>
        </div>
        {impact && (
          <>
            <div className="flex justify-between">
              <span className="opacity-60">Impact Score</span>
              <span className="font-semibold">{impact.impact_risk_score}</span>
            </div>
            <div className="flex justify-between">
              <span className="opacity-60">Classification</span>
              <span className="font-semibold" style={{ color: riskColors[impact.classification] }}>
                {impact.classification}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
