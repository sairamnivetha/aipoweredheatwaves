import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { postOptimizeResources } from '../api';

export default function ResourceSimulator({ city, impact }) {
  const [form, setForm] = useState({
    cooling_centers_available: 10,
    water_tankers: 20,
    medical_teams: 8,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: parseInt(e.target.value) || 0 }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await postOptimizeResources({
        city,
        ...form,
        impact_risk_score: impact?.impact_risk_score || 50,
      });
      setResult(res.data);
    } catch {
      setResult(null);
    }
    setLoading(false);
  };

  const priorityColor = {
    CRITICAL: '#ef4444',
    HIGH: '#f97316',
    MODERATE: '#eab308',
  };

  return (
    <div className="glass rounded-2xl p-6 h-full flex flex-col">
      <h3 className="text-sm font-semibold uppercase tracking-wider opacity-70 mb-4">
        🚑 Resource Allocation
      </h3>

      <form onSubmit={handleSubmit} className="space-y-3 text-sm">
        <div className="grid grid-cols-3 gap-3">
          {[
            { name: 'cooling_centers_available', label: '❄️ Cooling' },
            { name: 'water_tankers', label: '💧 Tankers' },
            { name: 'medical_teams', label: '🏥 Medical' },
          ].map(({ name, label }) => (
            <div key={name}>
              <label className="block text-xs opacity-60 mb-1">{label}</label>
              <input
                type="number" name={name} value={form[name]} onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/10
                           focus:ring-2 focus:ring-orange-500 focus:outline-none text-sm"
              />
            </div>
          ))}
        </div>

        <button
          type="submit" disabled={loading}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500
                     text-white font-semibold text-sm hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Optimizing...' : 'Optimize Allocation'}
        </button>
      </form>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 space-y-2 text-xs max-h-48 overflow-y-auto"
        >
          {result.deployment_plan?.map((zone, i) => (
            <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/10 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold">{zone.zone}</span>
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: priorityColor[zone.priority] }}
                >
                  {zone.priority}
                </span>
              </div>
              <div className="flex gap-3 opacity-70">
                <span>❄️ {zone.cooling_centers_assigned}</span>
                <span>💧 {zone.water_tankers_assigned}</span>
                <span>🏥 {zone.medical_teams_assigned}</span>
              </div>
            </div>
          ))}
          <p className="text-xs opacity-60 italic pt-2 border-t border-white/10">
            {result.recommendation}
          </p>
        </motion.div>
      )}
    </div>
  );
}
