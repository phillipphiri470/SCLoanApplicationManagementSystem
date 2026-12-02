import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // Without a limit, a hung server would leave pages loading forever.
  timeout: 20000,
});

let authToken = null;
let onUnauthorized = () => {};

// AuthContext owns the session and keeps these in sync.
export function setAuthToken(token) {
  authToken = token;
}

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

axiosClient.interceptors.request.use((config) => {
  if (authToken) config.headers.set('Authorization', `Bearer ${authToken}`);
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 from login means bad credentials; LoginPage shows that error itself.
    if (error.response?.status === 401 && error.config.url !== '/auth/login') {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
