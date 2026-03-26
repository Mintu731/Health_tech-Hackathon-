import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// Intercept responses for consistent error handling
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || err.message || 'Request failed';
    return Promise.reject(new Error(msg));
  }
);

// --- Patients ---
export const getPatients = (params = {}) => api.get('/patients', { params });
export const getPatientById = (id) => api.get(`/patients/${id}`);
export const getPatientByPid = (pid) => api.get(`/patients/pid/${pid}`);
export const getPatientStats = () => api.get('/patients/stats');
export const getDiseases = () => api.get('/patients/diseases');
export const getLocations = () => api.get('/patients/locations');
export const addPatient = (data) => api.post('/patients', data);

// --- CSV Upload ---
export const uploadCsv = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/csv/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// --- Trends ---
export const getTrends = (params = {}) => api.get('/trend/diseases', { params });

// --- Alerts ---
export const getHighAlerts = () => api.get('/alerts/high');
export const getAllAlerts = () => api.get('/alerts/all');

export default api;
