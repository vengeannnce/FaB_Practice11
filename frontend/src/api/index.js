import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'http://localhost:3000/api',
    headers: { 'Content-Type': 'application/json' }
});

apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status !== 401) {
            return Promise.reject(error);
        }
        const originalRequest = error.config;
        if (originalRequest._retry) {
            return Promise.reject(error);
        }
        const accessToken = localStorage.getItem('accessToken');
        const refreshToken = localStorage.getItem('refreshToken');
        const role = localStorage.getItem('role');
        if (!accessToken || !refreshToken) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('role');
            window.location.href = '/login';
            return Promise.reject(error);
        }
        try {
            originalRequest._retry = true;
            const refreshResponse = await apiClient.post('/auth/refresh', { refreshToken });
            const newAccessToken = refreshResponse.data.accessToken;
            const newRefreshToken = refreshResponse.data.refreshToken;
            const newRole = refreshResponse.data.role || role;
            localStorage.setItem('accessToken', newAccessToken);
            localStorage.setItem('refreshToken', newRefreshToken);
            localStorage.setItem('role', newRole);
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return apiClient(originalRequest);
        } catch (refreshError) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('role');
            window.location.href = '/login';
            return Promise.reject(refreshError);
        }
    }
);

export const api = {
    registerUser: async (userData) => {
        const response = await apiClient.post('/auth/register', userData);
        return response.data;
    },
    loginUser: async (credentials) => {
        const response = await apiClient.post('/auth/login', credentials);
        if (response.data.accessToken && response.data.refreshToken && response.data.role) {
            localStorage.setItem('accessToken', response.data.accessToken);
            localStorage.setItem('refreshToken', response.data.refreshToken);
            localStorage.setItem('role', response.data.role);
        }
        return response.data;
    },
    logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('role');
        window.location.reload();
    },
    getMe: async () => {
        const response = await apiClient.get('/auth/me');
        return response.data;
    },
    getUsers: async () => {
        const response = await apiClient.get('/users');
        return response.data;
    },
    getUserById: async (id) => {
        const response = await apiClient.get(`/users/${id}`);
        return response.data;
    },
    updateUser: async (id, userData) => {
        const response = await apiClient.put(`/users/${id}`, userData);
        return response.data;
    },
    deleteUser: async (id) => {
        await apiClient.delete(`/users/${id}`);
    },
    getProducts: async () => {
        const response = await apiClient.get('/products');
        return response.data;
    },
    createProduct: async (product) => {
        const response = await apiClient.post('/products', product);
        return response.data;
    },
    updateProduct: async (id, product) => {
        const response = await apiClient.put(`/products/${id}`, product);
        return response.data;
    },
    getProductById: async (id) => {
        const response = await apiClient.get(`/products/${id}`);
        return response.data;
    },
    deleteProduct: async (id) => {
        await apiClient.delete(`/products/${id}`);
    },
};