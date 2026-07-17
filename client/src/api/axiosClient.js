import axios from 'axios';
import { useSessionStore } from '../store/sessionStore';
import { useUiStore } from '../store/uiStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true // necessary for cookies to work
});

// Request Interceptor: Attach JWT token if present
axiosClient.interceptors.request.use(
  (config) => {
    const token = useSessionStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Silent Token Refresh and Global Error Handling
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors and retry with refreshed tokens
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const res = await axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
        const { accessToken } = res.data.data;
        
        // Save new token to session store
        useSessionStore.getState().setAccessToken(accessToken);
        
        // Re-run original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axiosClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear session
        useSessionStore.getState().logout();
        useUiStore.getState().addToast('Your session has expired. Please log in again.', 'error');
        return Promise.reject(refreshError);
      }
    }

    // Global Centralized Error Alerts
    const errorMsg = error.response?.data?.message || error.message || 'An unexpected error occurred';
    
    // Stricter checking to avoid showing redundant toast messages
    if (originalRequest.headers.Authorization && error.response?.status !== 401) {
      useUiStore.getState().addToast(errorMsg, 'error');
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
