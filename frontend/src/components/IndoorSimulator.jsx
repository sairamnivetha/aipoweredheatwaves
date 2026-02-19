import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { postIndoorSimulate } from '../api';

export default function IndoorSimulator({ city }) {
  const [form, setForm] = useState({
    outdoor_temp: 44,
    urban_heat_island: 3.5,
    building_type: 'concrete',
    ventilation_level: 'fan',
    occupancy_density: 1.0,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: isNaN(value) ? value : parseFloat(value) || value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await postIndoorSimulate(form);
      setResult(res.data);
    } catch {
      setResult(null);
    }
    setLoading(false);
  };

  const riskColor = {
    CRITICAL: '#ef4444',
    HIGH: '#f97316',
    MODERATE: '#eab308',
    LOW: '#22c55e',
  };

  return (
    <div className="glass rounded-2xl p-6 h-full flex flex-col">
      <h3 className="text-sm font-semibold uppercase tracking-wider opacity-70 mb-4">
        🔥 Indoor Heat Simulator
      </h3>

      <form onSubmit={handleSubmit} className="space-y-3 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs opacity-60 mb-1">Outdoor Temp (°C)</label>
            <input
              type="number" name="outdoor_temp" value={form.outdoor_temp}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/10 focus:ring-2
                         focus:ring-orange-500 focus:outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs opacity-60 mb-1">UHI Effect</label>
            <input
              type="number" step="0.1" name="urban_heat_island" value={form.urban_heat_island}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/10 focus:ring-2
                         focus:ring-orange-500 focus:outline-none text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs opacity-60 mb-1">Building Type</label>
          <select
            name="building_type" value={form.building_type} onChange={handleChange}
            className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/10
                       focus:ring-2 focus:ring-orange-500 focus:outline-none text-sm"
          >
            <option value="concrete">Concrete</option>
            <option value="brick">Brick</option>
            <option value="metal_sheet">Metal Sheet</option>
            <option value="wood">Wood</option>
            <option value="mud">Mud</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs opacity-60 mb-1">Ventilation</label>
            <select
              name="ventilation_level" value={form.ventilation_level} onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/10
                         focus:ring-2 focus:ring-orange-500 focus:outline-none text-sm"
            >
              <option value="none">None</option>
              <option value="natural">Natural</option>
              <option value="fan">Fan</option>
              <option value="cooler">Evap Cooler</option>
              <option value="ac">Air Conditioner</option>
            </select>
          </div>
          <div>
            <label className="block text-xs opacity-60 mb-1">Occupancy (p/m²)</label>
            <input
              type="number" step="0.1" name="occupancy_density" value={form.occupancy_density}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/10 focus:ring-2
                         focus:ring-orange-500 focus:outline-none text-sm"
            />
          </div>
        </div>

        <button
          type="submit" disabled={loading}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-red-500
                     text-white font-semibold text-sm hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Simulating...' : 'Simulate'}
        </button>
      </form>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 text-sm"
        >
          <div className="flex justify-between">
            <span className="opacity-60">Indoor Temp</span>
            <span className="font-bold text-lg" style={{ color: riskColor[result.heat_stress_risk] }}>
              {result.estimated_indoor_temp}°C
            </span>
          </div>
          <div className="flex justify-between">
            <span className="opacity-60">Heat Stress</span>
            <span className="font-bold" style={{ color: riskColor[result.heat_stress_risk] }}>
              {result.heat_stress_risk}
            </span>
          </div>
          <p className="text-xs opacity-70 pt-1 border-t border-white/10">{result.advice}</p>
        </motion.div>
      )}
    </div>
  );
}
