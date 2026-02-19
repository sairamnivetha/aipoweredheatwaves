import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

export const fetchCities = () => api.get('/cities');
export const fetchDashboard = (city) => api.get(`/dashboard/${city}`);
export const fetchPrediction = (city) => api.get(`/predict/${city}`);
export const fetchImpactRisk = (city) => api.get(`/impact-risk/${city}`);
export const fetchVulnerability = (city) => api.get(`/vulnerability/${city}`);
export const fetchGeoRisk = (city) => api.get(`/geo-risk/${city}`);
export const fetchHospitals = (city) => api.get(`/hospitals/${city}`);
export const fetchExplain = (city) => api.get(`/explain/${city}`);
export const fetchEconomicImpact = (city) => api.get(`/economic-impact/${city}`);
export const fetchMemory = (city) => api.get(`/memory/${city}`);
export const fetchResilience = (city) => api.get(`/resilience/${city}`);

export const postIndoorSimulate = (data) => api.post('/indoor-simulate', data);
export const postOptimizeResources = (data) => api.post('/optimize-resources', data);
export const postCitizenReport = (data) => api.post('/citizen-report', data);
export const postTriggerAlert = (city) => api.post(`/trigger-alert/${city}`);
export const postChat = (data) => api.post('/chat', data);

export default api;
