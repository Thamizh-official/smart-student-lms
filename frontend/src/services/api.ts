import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api', // Maps directly to Spring Boot backend port
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject JWT Token from local storage
api.interceptors.request.use(
  (config) => {
    const session = localStorage.getItem('user_session');
    if (session) {
      const { token } = JSON.parse(session);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Graceful logout on unauthorized errors (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("Unauthorized API call, clearing session.");
      localStorage.removeItem('user_session');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
