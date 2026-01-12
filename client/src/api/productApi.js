import API from './axios';

export const getAllProducts = async () => {
    try {
        const response = await API.get('/products');
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Failed to fetch products';
    }
};

export const createProduct = async (productData) => {
    try {
        const response = await API.post('/products', productData);
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Failed to create product';
    }
};

export const deleteProduct = async (id) => {
    try {
        const response = await API.delete(`/products/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Failed to delete product';
    }
};
export const getSuggestedProducts = async () => {
    try {
        const response = await API.get('/products/suggested');
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Failed to fetch suggested products';
    }
};
