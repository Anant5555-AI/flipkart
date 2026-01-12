import axios from './axios';

// Get Admin Dashboard Stats
export const getAdminStats = async () => {
    try {
        const response = await axios.get('/admin/stats');
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Failed to fetch admin stats';
    }
};
