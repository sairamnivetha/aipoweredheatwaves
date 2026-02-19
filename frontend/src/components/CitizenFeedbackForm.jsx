import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { postCitizenReport } from '../api';

export default function CitizenFeedbackForm({ city }) {
  const [form, setForm] = useState({
    report_type: 'heat_distress',
    severity: 3,
    description: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === 'severity' ? parseInt(value) : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await postCitizenReport({ city, ...form });
      setResult(res.data);
    } catch {
      setResult(null);
    }
    setLoading(false);
  };

  return (
    <div className="glass rounded-2xl p-6 h-full flex flex-col">
      <h3 className="text-sm font-semibold uppercase tracking-wider opacity-70 mb-4">
        🧍 Citizen Feedback
      </h3>

      <form onSubmit={handleSubmit} className="space-y-3 text-sm flex-1">
        <div>
          <label className="block text-xs opacity-60 mb-1">Report Type</label>
          <select
            name="report_type" value={form.report_type} onChange={handleChange}
            className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/10
                       focus:ring-2 focus:ring-orange-500 focus:outline-none text-sm"
          >
            <option value="heat_distress">Heat Distress</option>
            <option value="water_shortage">Water Shortage</option>
            <option value="power_outage">Power Outage</option>
            <option value="medical_emergency">Medical Emergency</option>
            <option value="road_damage">Road Damage</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-xs opacity-60 mb-1">Severity (1-5)</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setForm((f) => ({ ...f, severity: s }))}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition
                  ${form.severity === s
                    ? s >= 4 ? 'bg-red-500 text-white'
                      : s >= 3 ? 'bg-orange-500 text-white'
                        : 'bg-green-500 text-white'
                    : 'bg-white/10 opacity-60 hover:opacity-100'
                  }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs opacity-60 mb-1">Description (optional)</label>
          <textarea
            name="description" value={form.description} onChange={handleChange}
            rows={2}
            className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/10
                       focus:ring-2 focus:ring-orange-500 focus:outline-none text-sm resize-none"
            placeholder="Describe the situation..."
          />
        </div>

        <button
          type="submit" disabled={loading}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-green-500 to-teal-500
                     text-white font-semibold text-sm hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit Report'}
        </button>
      </form>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-xs"
        >
          <p className="font-semibold text-green-400">✓ {result.message}</p>
          <p className="opacity-60 mt-1">Risk adjustment: +{result.risk_adjustment_pct}%</p>
        </motion.div>
      )}
    </div>
  );
}
