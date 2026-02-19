import React from 'react';

export default function HospitalLayer({ hospitals }) {
  if (!hospitals?.hospitals) return null;

  return (
    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      {hospitals.hospitals.map((h, i) => (
        <div
          key={i}
          className="glass rounded-xl p-3 text-xs space-y-1"
        >
          <div className="font-semibold text-blue-400 truncate">🏥 {h.name}</div>
          <div className="flex justify-between opacity-70">
            <span>Beds</span>
            <span className="font-semibold">{h.beds}</span>
          </div>
          <div className="flex justify-between opacity-70">
            <span>Heat Ready</span>
            <span
              className="font-semibold"
              style={{ color: h.heat_readiness_score >= 80 ? '#22c55e' : h.heat_readiness_score >= 60 ? '#f59e0b' : '#ef4444' }}
            >
              {h.heat_readiness_score}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
