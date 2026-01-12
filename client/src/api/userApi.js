import API from './axios';

export const getAllUsers = async () => {
    try {
        const response = await API.get('/users');
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Failed to fetch users';
    }
};

export const deleteUser = async (id) => {
    try {
        const response = await API.delete(`/users/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Failed to delete user';
    }
};
