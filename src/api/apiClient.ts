import axios from 'axios';

// Toggle this to true to switch the entire app to a live backend!
export const USE_REAL_API = true;

// Real backend client configuration
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add standard authentication interceptor for the live client
apiClient.interceptors.request.use((config) => {
  const admin = localStorage.getItem('organic_shop_current_admin');
  const customer = localStorage.getItem('organic_shop_current_customer');
  const activeUser = admin ? JSON.parse(admin) : customer ? JSON.parse(customer) : null;

  if (activeUser && activeUser.token) {
    config.headers.Authorization = `Bearer ${activeUser.token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Intercept response errors to extract friendly backend error messages
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.data && error.response.data.message) {
      error.message = error.response.data.message;
    }
    return Promise.reject(error);
  }
);

// Simulated delay helper for mock APIs
export const simulateNetworkLatency = async (ms = 400): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};
