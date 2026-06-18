import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

const instance = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Request interceptor: attach Authorization header if token in localStorage
instance.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (e) {
    // noop
  }
  return config;
});

// Response interceptor: handle 401 and extract message
instance.interceptors.response.use(
  (res) => res,
  (error) => {
    const { response } = error;
    if (response && response.status === 401) {
      // clear auth and redirect to login
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } catch (e) {}
      // small delay to allow any pending tasks
      window.location.href = '/login';
      return Promise.reject(response.data || { message: 'Unauthorized' });
    }
    const serverMessage = response && response.data && (response.data.message || response.data.error || response.data.errors);
    const message = serverMessage || error.message || 'An error occurred';
    return Promise.reject({ message, status: response ? response.status : 0 });
  }
);

export default instance;
