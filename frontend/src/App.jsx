import React, { useEffect, Suspense, lazy } from 'react';
import useStore from './store';
import { fetchCities, fetchDashboard } from './api';
import CitySelector from './components/CitySelector';
import AlertBanner from './components/AlertBanner';
import RiskGauge from './components/RiskGauge';
import VulnerabilityCard from './components/VulnerabilityCard';
import ResilienceScoreCard from './components/ResilienceScoreCard';
import EconomicImpact from './components/EconomicImpact';
import SHAPPanel from './components/SHAPPanel';
import MemoryComparison from './components/MemoryComparison';
import IndoorSimulator from './components/IndoorSimulator';
import ResourceSimulator from './components/ResourceSimulator';
import CitizenFeedbackForm from './components/CitizenFeedbackForm';
import HeatMap from './components/HeatMap';
import HospitalLayer from './components/HospitalLayer';
import ChatBot from './components/ChatBot';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const {
    selectedCity, setSelectedCity, setCities,
    dashboard, setDashboard, loading, setLoading, setError,
    darkMode, toggleDarkMode, alertData,
  } = useStore();

  // Load cities on mount
  useEffect(() => {
    fetchCities()
      .then((res) => setCities(res.data.cities))
      .catch(() => {});
  }, []);

  // Load dashboard when city changes
  useEffect(() => {
    if (!selectedCity) return;
    setLoading(true);
    fetchDashboard(selectedCity)
      .then((res) => setDashboard(res.data))
      .catch((err) => setError(err.message));
  }, [selectedCity]);

  const pred = dashboard?.prediction;
  const impact = dashboard?.impact_risk;

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className={`min-h-screen ${darkMode ? 'heat-bg text-white' : 'heat-bg-light text-gray-900'} transition-colors duration-500`}>
        {/* Alert */}
        <AnimatePresence>
          {alertData && <AlertBanner />}
        </AnimatePresence>

        {/* Header */}
        <header className="sticky top-0 z-40 glass dark:glass px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔥</span>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
              Climate Intelligence Platform
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <CitySelector />
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl glass hover:bg-white/10 transition text-lg"
              title="Toggle theme"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </header>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500" />
          </div>
        )}

        {/* Main */}
        {dashboard && !loading && (
          <main className="max-w-[1600px] mx-auto px-4 py-6 space-y-6">
            {/* Row 1: Risk + Vuln + Resilience */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <RiskGauge prediction={pred} impact={impact} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <VulnerabilityCard data={dashboard.vulnerability} impact={impact} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <ResilienceScoreCard data={dashboard.resilience} />
              </motion.div>
            </div>

            {/* Row 2: Map */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="glass rounded-2xl p-4"
            >
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                🗺️ Geospatial Heat Map
              </h2>
              <div className="h-[450px] rounded-xl overflow-hidden">
                <HeatMap
                  geoRisk={dashboard.geo_risk}
                  hospitals={dashboard.hospitals}
                />
              </div>
              <HospitalLayer hospitals={dashboard.hospitals} />
            </motion.div>

            {/* Row 3: SHAP + Economic + Memory */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <SHAPPanel city={selectedCity} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <EconomicImpact data={dashboard.economic_impact} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <MemoryComparison data={dashboard.memory} />
              </motion.div>
            </div>

            {/* Row 4: Simulators + Feedback */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <IndoorSimulator city={selectedCity} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <ResourceSimulator city={selectedCity} impact={impact} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
              >
                <CitizenFeedbackForm city={selectedCity} />
              </motion.div>
            </div>
          </main>
        )}

        {/* Chatbot */}
        <ChatBot />
      </div>
    </div>
  );
}

export default App;
