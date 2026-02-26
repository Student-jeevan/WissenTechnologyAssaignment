import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8081',
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url || '';

        // Let the login/signup pages themselves handle auth errors for those requests
        const isAuthRequest =
            requestUrl.includes('/auth/login') || requestUrl.includes('/auth/signup');

        if (status === 401 && !isAuthRequest) {
            localStorage.removeItem('token');
            localStorage.removeItem('userName');

            // Avoid redirect loop if already on login
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }

        return Promise.reject(error);
    }
);

export default api;
