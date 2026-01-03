import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
    async register(data) {
        const response = await api.post('/auth/register', data);
        if (response.data.success) {
            await AsyncStorage.setItem('token', response.data.data.token);
            await AsyncStorage.setItem('user', JSON.stringify(response.data.data));
        }
        return response.data;
    },

    async login(email, password) {
        const response = await api.post('/auth/login', { email, password });
        if (response.data.success) {
            await AsyncStorage.setItem('token', response.data.data.token);
            await AsyncStorage.setItem('user', JSON.stringify(response.data.data));
        }
        return response.data;
    },

    async logout() {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
    },

    async getCurrentUser() {
        const response = await api.get('/auth/me');
        return response.data;
    },

    async requestAgent(formData) {
        const response = await api.post('/auth/request-agent', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },

    async getStoredUser() {
        const userStr = await AsyncStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }
};

export const propertyService = {
    async getProperties(params = {}) {
        const response = await api.get('/properties', { params });
        return response.data;
    },

    async getProperty(id) {
        const response = await api.get(`/properties/${id}`);
        return response.data;
    },

    async createProperty(formData) {
        const response = await api.post('/properties', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },

    async updateProperty(id, formData) {
        const response = await api.put(`/properties/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },

    async deleteProperty(id) {
        const response = await api.delete(`/properties/${id}`);
        return response.data;
    },

    async getNearbyProperties(latitude, longitude, maxDistance = 10000) {
        const response = await api.get('/properties/nearby', {
            params: { latitude, longitude, maxDistance }
        });
        return response.data;
    },

    async getMyProperties() {
        const response = await api.get('/users/my-properties');
        return response.data;
    }
};

export const agentService = {
    async getAgents(params = {}) {
        const response = await api.get('/agents', { params });
        return response.data;
    },

    async getAgent(id) {
        const response = await api.get(`/agents/${id}`);
        return response.data;
    },

    async getAgentProperties(id) {
        const response = await api.get(`/agents/${id}/properties`);
        return response.data;
    },

    async engageAgent(data) {
        const response = await api.post('/agents/engage', data);
        return response.data;
    },

    async getEngagements() {
        const response = await api.get('/agents/engagements');
        return response.data;
    }
};

export const userService = {
    async getProfile() {
        const response = await api.get('/users/profile');
        return response.data;
    },

    async updateProfile(data) {
        const response = await api.put('/users/profile', data);
        return response.data;
    }
};

export const favoriteService = {
    async getFavorites() {
        const response = await api.get('/favorites');
        return response.data;
    },

    async addFavorite(propertyId) {
        const response = await api.post(`/favorites/${propertyId}`);
        return response.data;
    },

    async removeFavorite(propertyId) {
        const response = await api.delete(`/favorites/${propertyId}`);
        return response.data;
    },

    async checkFavorite(propertyId) {
        const response = await api.get(`/favorites/check/${propertyId}`);
        return response.data;
    }
};

export const paymentService = {
    async createCheckoutSession() {
        const response = await api.post('/payments/create-checkout-session');
        return response.data;
    }
};


