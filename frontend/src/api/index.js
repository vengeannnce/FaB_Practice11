import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'http://localhost:3000/api',
    headers: { 'Content-Type': 'application/json' }
});

// Автоматически добавляем токен ко всем запросам
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const api = {
    registerUser: async (userData) => {
        const response = await apiClient.post('/auth/register', userData);
        return response.data;
    },
    loginUser: async (credentials) => {
        const response = await apiClient.post('/auth/login', credentials);
        if (response.data.accessToken && response.data.refreshToken) {
            localStorage.setItem('accessToken', response.data.accessToken);
            localStorage.setItem('refreshToken', response.data.refreshToken);
        }
        return response.data;
    },
    logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.reload();
    },
    getMe: async () => {
        const response = await apiClient.get('/auth/me');
        return response.data;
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
    deleteProduct: async (id) => {
        await apiClient.delete(`/products/${id}`);
    },
};