const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

exports.getAdminStats = async (req, res, next) => {
    try {
        // 1. Basic Counts
        const totalUsers = await User.countDocuments();
        const totalProducts = await Product.countDocuments();
        const totalOrders = await Order.countDocuments();

        // 2. Total Revenue (Sum of all orders)
        // Since Order model doesn't seem to have a totalAmount field, we aggregate items
        const revenueAggregation = await Order.aggregate([
            { $unwind: "$items" },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }
                }
            }
        ]);
        const totalRevenue = revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;

        // 3. Sales Chart Data (Revenue per Month)
        const salesChartData = await Order.aggregate([
            { $unwind: "$items" },
            {
                $group: {
                    _id: {
                        month: { $month: "$createdAt" },
                        year: { $year: "$createdAt" }
                    },
                    sales: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
            { $limit: 6 } // Last 6 months
        ]);

        // Map month numbers to names
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const formattedSalesData = salesChartData.map(item => ({
            name: monthNames[item._id.month - 1],
            sales: item.sales
        }));

        // 4. Products per Category (Pie Chart)
        const categoryAggregation = await Product.aggregate([
            {
                $group: {
                    _id: "$category",
                    value: { $sum: 1 }
                }
            }
        ]);

        const formattedCategoryData = categoryAggregation.map(item => ({
            name: item._id,
            value: item.value
        }));

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalProducts,
                totalOrders,
                totalRevenue,
                salesData: formattedSalesData,
                categoryData: formattedCategoryData
            }
        });

    } catch (error) {
        next(error);
    }
};
