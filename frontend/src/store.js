import { create } from 'zustand';

const useStore = create((set, get) => ({
  // City
  selectedCity: 'Chennai',
  cities: [],
  setSelectedCity: (city) => set({ selectedCity: city }),
  setCities: (cities) => set({ cities }),

  // Dashboard data
  dashboard: null,
  loading: false,
  error: null,
  setDashboard: (data) => set({ dashboard: data, loading: false, error: null }),
  setLoading: (val) => set({ loading: val }),
  setError: (err) => set({ error: err, loading: false }),

  // Dark mode
  darkMode: true,
  toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

  // Alert
  alertData: null,
  setAlertData: (data) => set({ alertData: data }),
  clearAlert: () => set({ alertData: null }),
}));

export default useStore;
