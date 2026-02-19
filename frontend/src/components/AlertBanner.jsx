import React from 'react';
import { motion } from 'framer-motion';
import useStore from '../store';
import { postTriggerAlert } from '../api';

export default function AlertBanner() {
  const { alertData, clearAlert, selectedCity, setAlertData } = useStore();

  const handleTriggerTest = async () => {
    try {
      const res = await postTriggerAlert(selectedCity);
      setAlertData(res.data);
    } catch {}
  };

  if (!alertData) return null;

  return (
    <motion.div
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -80, opacity: 0 }}
      className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-red-600 to-red-800
                 text-white px-6 py-4 shadow-2xl"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <motion.span
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-3xl"
          >
            🚨
          </motion.span>
          <div>
            <h3 className="font-bold text-lg">EMERGENCY ALERT — {alertData.city}</h3>
            <p className="text-sm opacity-90">
              {alertData.affected_zones?.length} zones affected •
              Alert ID: {alertData.alert_id} •
              Status: {alertData.status}
            </p>
            <p className="text-xs opacity-70 mt-1">
              Alert sent to local authority via email & SMS (simulated)
            </p>
          </div>
        </div>
        <button
          onClick={clearAlert}
          className="px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition text-sm font-semibold"
        >
          Dismiss
        </button>
      </div>
    </motion.div>
  );
}
