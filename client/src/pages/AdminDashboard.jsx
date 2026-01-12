import React, { useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { motion } from 'framer-motion';
import { getAllUsers, deleteUser } from '../api/userApi';
import { getAllProducts, deleteProduct, createProduct } from '../api/productApi';
import { getAdminStats } from '../api/adminApi';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        salesData: [],
        categoryData: []
    });

    // Product Form State
    const [showProductForm, setShowProductForm] = useState(false);
    const [newProduct, setNewProduct] = useState({
        title: '',
        description: '',
        price: '',
        category: '',
        image: '',
        brand: '',
        stock: ''
    });

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

    // Fetch Data logic
    useEffect(() => {
        if (activeTab === 'users') {
            fetchUsers();
        } else if (activeTab === 'products') {
            fetchProducts();
        } else if (activeTab === 'overview') {
            fetchStats();
        }
    }, [activeTab]);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const data = await getAdminStats();
            if (data.success) {
                setStats(data.data);
            }
        } catch (err) {
            console.error(err);
            setError('Failed to fetch dashboard stats');
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await getAllUsers();
            setUsers(data.data);
        } catch (err) {
            console.error("Error fetching users:", err);
            setError('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await getAllProducts();
            setProducts(data.data);
        } catch (err) {
            setError('Failed to fetch products');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveUser = async (id) => {
        if (window.confirm('Are you sure you want to remove this user? They will need to register again.')) {
            try {
                await deleteUser(id);
                setUsers(users.filter(user => user._id !== id));
            } catch (err) {
                alert(err);
            }
        }
    };

    const handleDeleteProduct = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await deleteProduct(id);
                setProducts(products.filter(p => p._id !== id));
            } catch (err) {
                alert(err);
            }
        }
    };

    const handleCreateProduct = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...newProduct,
                thumbnail: newProduct.image, // Map image to schema's thumbnail
                price: Number(newProduct.price),
                stock: Number(newProduct.stock)
            };
            await createProduct(payload);
            setShowProductForm(false);
            setNewProduct({ title: '', description: '', price: '', category: '', image: '', brand: '', stock: '' });
            fetchProducts(); // Refresh list
        } catch (err) {
            alert(err);
        }
    };

    // Render Content Components
    const renderOverview = () => (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { title: 'Total Revenue', value: `₹${stats.totalRevenue?.toLocaleString('en-IN') || 0}`, color: 'bg-green-500' },
                    { title: 'Total Orders', value: stats.totalOrders?.toLocaleString() || 0, color: 'bg-blue-500' },
                    { title: 'Total Users', value: stats.totalUsers?.toLocaleString() || 0, color: 'bg-purple-500' },
                    { title: 'Total Products', value: stats.totalProducts?.toLocaleString() || 0, color: 'bg-orange-500' }
                ].map((stat, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
                    >
                        <div className="flex items-center">
                            <div className={`p-3 rounded-lg ${stat.color} bg-opacity-10 mr-4`}>
                                <div className={`w-6 h-6 ${stat.color} rounded-full`} />
                            </div>
                            <div>
                                <p className="text-gray-500 text-sm">{stat.title}</p>
                                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-semibold mb-6">Sales Overview (Last 6 Months)</h2>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={stats.salesData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip formatter={(value) => `₹${value}`} />
                                <Line type="monotone" dataKey="sales" stroke="#2874f0" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-semibold mb-6">Category Distribution</h2>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stats.categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                    paddingAngle={5}
                                >
                                    {stats.categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderUsers = () => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-800">User Management</h2>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-600 text-sm uppercase">
                        <tr>
                            <th className="p-4">Name</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {users.map(user => (
                            <tr key={user._id} className="hover:bg-gray-50">
                                <td className="p-4 font-medium">{user.name}</td>
                                <td className="p-4 text-gray-500">{user.email}</td>
                                <td className="p-4"><span className={`px-2 py-1 rounded text-xs ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>{user.role}</span></td>
                                <td className="p-4">
                                    <button
                                        onClick={() => handleRemoveUser(user._id)}
                                        className="text-red-500 hover:text-red-700 font-medium text-sm"
                                        disabled={user.email === 'anant@123'} // Prevent deleting super admin
                                    >
                                        Remove
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderProducts = () => (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-800">Product Management</h2>
                <button
                    onClick={() => setShowProductForm(!showProductForm)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    {showProductForm ? 'Cancel' : 'Add New Product'}
                </button>
            </div>

            {showProductForm && (
                <form onSubmit={handleCreateProduct} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 grid grid-cols-2 gap-4">
                    <input className="border p-2 rounded" placeholder="Title" value={newProduct.title} onChange={e => setNewProduct({ ...newProduct, title: e.target.value })} required />
                    <input className="border p-2 rounded" placeholder="Price" type="number" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} required />
                    <input className="border p-2 rounded" placeholder="Category" value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })} required />
                    <input className="border p-2 rounded" placeholder="Brand" value={newProduct.brand} onChange={e => setNewProduct({ ...newProduct, brand: e.target.value })} />
                    <input className="border p-2 rounded" placeholder="Stock" type="number" value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })} />
                    <input className="border p-2 rounded col-span-2" placeholder="Image URL" value={newProduct.image} onChange={e => setNewProduct({ ...newProduct, image: e.target.value })} required />
                    <textarea className="border p-2 rounded col-span-2" placeholder="Description" value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} rows="3" />
                    <button type="submit" className="col-span-2 bg-green-600 text-white py-2 rounded hover:bg-green-700">Create Product</button>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map(product => (
                    <div key={product._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                        <img src={product.image} alt={product.title} className="h-48 w-full object-contain p-4 bg-gray-50" />
                        <div className="p-4 flex-1 flex flex-col">
                            <h3 className="font-semibold text-gray-800 mb-2 truncate">{product.title}</h3>
                            <div className="flex justify-between items-center mt-auto">
                                <span className="font-bold text-gray-900">₹{product.price}</span>
                                <button
                                    onClick={() => handleDeleteProduct(product._id)}
                                    className="text-red-500 hover:text-red-700 text-sm font-medium bg-red-50 px-3 py-1 rounded"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                    <div className="flex bg-white rounded-lg shadow-sm p-1 border border-gray-200">
                        {['overview', 'users', 'products'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-colors ${activeTab === tab ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <strong className="font-bold">Error: </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}

                {loading ? <div className="text-center py-20">Loading...</div> : (
                    <>
                        {activeTab === 'overview' && renderOverview()}
                        {activeTab === 'users' && renderUsers()}
                        {activeTab === 'products' && renderProducts()}
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
