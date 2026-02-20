import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const API = 'http://localhost:5000/api';
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const AdminDashboard = () => {
    const [stats, setStats] = useState({ products: 0, lowStock: 0, totalSales: 0, totalPurchases: 0, customers: 0, pendingPurchases: 0 });
    const [salesData, setSalesData] = useState([]);
    const [stockData, setStockData] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [productsRes, salesRes, purchasesRes, customersRes] = await Promise.all([
                    axios.get(`${API}/products`),
                    axios.get(`${API}/sales`),
                    axios.get(`${API}/purchases`),
                    axios.get(`${API}/customers`)
                ]);

                const products = productsRes.data;
                const sales = salesRes.data;
                const purchases = purchasesRes.data;

                setStats({
                    products: products.length,
                    lowStock: products.filter(p => p.stockQuantity < p.lowStockThreshold).length,
                    totalSales: sales.reduce((sum, s) => sum + Number(s.totalAmount), 0),
                    totalPurchases: purchases.reduce((sum, p) => sum + Number(p.totalAmount), 0),
                    customers: customersRes.data.length,
                    pendingPurchases: purchases.filter(p => p.status === 'pending').length
                });

                // Sales Chart by Date
                const salesByDate = {};
                sales.forEach(sale => {
                    const date = new Date(sale.date || sale.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
                    salesByDate[date] = (salesByDate[date] || 0) + Number(sale.totalAmount);
                });
                setSalesData(Object.keys(salesByDate).map(date => ({ date, amount: salesByDate[date] })));

                // Stock Value Chart
                setStockData(products
                    .map(p => ({ name: p.name.split(' ').slice(0, 2).join(' '), value: p.stockQuantity * Number(p.costPrice) }))
                    .sort((a, b) => b.value - a.value)
                    .slice(0, 8));

                // Top Selling Products
                const productSaleMap = {};
                sales.forEach(sale => {
                    (sale.SaleItems || []).forEach(item => {
                        const name = item.Product?.name || `Product #${item.productId}`;
                        if (!productSaleMap[name]) productSaleMap[name] = { qty: 0, revenue: 0 };
                        productSaleMap[name].qty += item.quantity;
                        productSaleMap[name].revenue += item.quantity * Number(item.salePrice);
                    });
                });
                setTopProducts(Object.entries(productSaleMap)
                    .map(([name, data]) => ({ name: name.split(' ').slice(0, 2).join(' '), ...data }))
                    .sort((a, b) => b.revenue - a.revenue)
                    .slice(0, 5));

                // Category Distribution
                const catMap = {};
                products.forEach(p => {
                    const cat = p.Category?.name || 'Uncategorized';
                    catMap[cat] = (catMap[cat] || 0) + 1;
                });
                setCategoryData(Object.entries(catMap).map(([name, value]) => ({ name, value })));

            } catch (error) {
                console.error("Error loading dashboard stats", error);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const navLinks = [
        { to: '/admin/inventory', label: 'Inventory', icon: '📦', desc: 'Products, stock, low stock alerts', color: 'bg-blue-50 border-blue-200 hover:border-blue-400' },
        { to: '/admin/billing', label: 'POS / Billing', icon: '🧾', desc: 'Create bills, GST invoice, PDF', color: 'bg-purple-50 border-purple-200 hover:border-purple-400' },
        { to: '/admin/purchases', label: 'Purchases', icon: '🏭', desc: 'Supplier orders & stock in', color: 'bg-orange-50 border-orange-200 hover:border-orange-400' },
        { to: '/admin/sales', label: 'Sales', icon: '💰', desc: 'Sales history & download', color: 'bg-green-50 border-green-200 hover:border-green-400' },
        { to: '/admin/payments', label: 'Payments', icon: '💳', desc: 'Customer & supplier payments', color: 'bg-yellow-50 border-yellow-200 hover:border-yellow-400' },
        { to: '/admin/customers', label: 'Customers', icon: '👥', desc: 'Customer records & history', color: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400' },
        { to: '/admin/suppliers', label: 'Suppliers', icon: '🤝', desc: 'Supplier records & summary', color: 'bg-red-50 border-red-200 hover:border-red-400' },
        { to: '/admin/reports', label: 'Reports', icon: '📊', desc: 'Download Excel reports', color: 'bg-teal-50 border-teal-200 hover:border-teal-400' },
    ];

    if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                    <p className="text-gray-500 text-sm mt-1">Textile Management System — Overview</p>
                </div>
                <Link to="/" className="text-indigo-600 hover:underline text-sm flex items-center gap-1">
                    🛍️ View Store
                </Link>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                {[
                    { label: 'Total Products', value: stats.products, color: 'bg-blue-500', icon: '📦' },
                    { label: 'Low Stock', value: stats.lowStock, color: 'bg-red-500', icon: '⚠️' },
                    { label: 'Total Sales', value: `₹${stats.totalSales.toFixed(0)}`, color: 'bg-green-500', icon: '💰' },
                    { label: 'Total Purchases', value: `₹${stats.totalPurchases.toFixed(0)}`, color: 'bg-orange-500', icon: '🏭' },
                    { label: 'Customers', value: stats.customers, color: 'bg-indigo-500', icon: '👥' },
                    { label: 'Pending Orders', value: stats.pendingPurchases, color: 'bg-yellow-500', icon: '⏳' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white rounded-xl shadow p-4 text-center border hover:shadow-md transition">
                        <div className={`${stat.color} text-white rounded-lg w-10 h-10 flex items-center justify-center mx-auto mb-2 text-lg`}>{stat.icon}</div>
                        <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                        <p className="text-xl font-bold text-gray-800 mt-1">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow">
                    <h3 className="text-base font-bold mb-4 text-gray-700">📈 Daily Sales Trend</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={salesData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                                <YAxis tick={{ fontSize: 11 }} />
                                <Tooltip formatter={v => [`₹${Number(v).toFixed(2)}`, 'Sales']} />
                                <Line type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 3 }} name="Sales (₹)" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow">
                    <h3 className="text-base font-bold mb-4 text-gray-700">🏆 Top Products by Revenue</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={topProducts} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis type="number" tick={{ fontSize: 10 }} />
                                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={80} />
                                <Tooltip formatter={v => [`₹${Number(v).toFixed(2)}`, 'Revenue']} />
                                <Bar dataKey="revenue" fill="#10b981" radius={[0, 4, 4, 0]} name="Revenue" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow">
                    <h3 className="text-base font-bold mb-4 text-gray-700">📦 Stock Value by Product</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stockData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                <YAxis tick={{ fontSize: 11 }} />
                                <Tooltip formatter={v => [`₹${Number(v).toFixed(2)}`, 'Stock Value']} />
                                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} name="Stock Value (₹)" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow">
                    <h3 className="text-base font-bold mb-4 text-gray-700">🗂️ Product Category Distribution</h3>
                    <div className="h-64 flex items-center justify-center">
                        {categoryData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={categoryData} cx="50%" cy="50%" outerRadius={90} dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                                        {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : <p className="text-gray-400">No category data</p>}
                    </div>
                </div>
            </div>

            {/* Navigation Cards */}
            <h2 className="text-lg font-bold text-gray-700 mb-4">Quick Navigation</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {navLinks.map(link => (
                    <Link key={link.to} to={link.to}
                        className={`block p-5 rounded-xl border-2 transition-all duration-200 ${link.color}`}>
                        <div className="text-2xl mb-2">{link.icon}</div>
                        <h3 className="font-bold text-gray-800 text-sm">{link.label}</h3>
                        <p className="text-xs text-gray-500 mt-1">{link.desc}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default AdminDashboard;
