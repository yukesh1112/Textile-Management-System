import React, { useEffect, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

const API = 'http://localhost:5000/api';

const SalesManager = () => {
    const [sales, setSales] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedSale, setSelectedSale] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAll();
    }, []);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [salesRes, custRes] = await Promise.all([
                axios.get(`${API}/sales`),
                axios.get(`${API}/customers`)
            ]);
            setSales(salesRes.data);
            setCustomers(custRes.data);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const filteredSales = sales.filter(s => {
        const matchSearch = search === '' ||
            String(s.id).includes(search) ||
            (s.Customer?.name || 'Guest').toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === 'all' || s.paymentStatus === filterStatus;
        return matchSearch && matchStatus;
    });

    const totalRevenue = filteredSales.reduce((s, sale) => s + Number(sale.totalAmount), 0);
    const totalPending = filteredSales.filter(s => s.paymentStatus !== 'paid').reduce((s, sale) => s + Number(sale.totalAmount), 0);

    // Monthly sales summary
    const monthlySummary = sales.reduce((acc, sale) => {
        const month = new Date(sale.date || sale.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
        if (!acc[month]) acc[month] = { count: 0, total: 0 };
        acc[month].count++;
        acc[month].total += Number(sale.totalAmount);
        return acc;
    }, {});

    const downloadExcel = () => {
        const ws1 = XLSX.utils.json_to_sheet(filteredSales.map(s => ({
            'ID': s.id,
            'Date': new Date(s.date || s.createdAt).toLocaleDateString(),
            'Customer': s.Customer?.name || 'Guest',
            'Total (₹)': Number(s.totalAmount).toFixed(2),
            'Status': s.status,
            'Payment': s.paymentStatus
        })));
        const ws2 = XLSX.utils.json_to_sheet(Object.entries(monthlySummary).map(([m, d]) => ({
            'Month': m, 'Orders': d.count, 'Total Sales (₹)': d.total.toFixed(2)
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws1, 'Sales');
        XLSX.utils.book_append_sheet(wb, ws2, 'Monthly Summary');
        XLSX.writeFile(wb, 'Sales_Report.xlsx');
    };

    if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Sales Report</h1>
                <button onClick={downloadExcel} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm flex items-center gap-2">
                    📥 Download Excel
                </button>
            </div>

            {/* KPI */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-xs text-green-600 font-semibold uppercase">Total Revenue</p>
                    <p className="text-2xl font-bold text-green-700">₹{totalRevenue.toFixed(2)}</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-xs text-blue-600 font-semibold uppercase">Total Orders</p>
                    <p className="text-2xl font-bold text-blue-700">{filteredSales.length}</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-xs text-yellow-600 font-semibold uppercase">Pending Payment</p>
                    <p className="text-2xl font-bold text-yellow-700">{sales.filter(s => s.paymentStatus !== 'paid').length} orders</p>
                </div>
            </div>

            {/* Monthly Summary */}
            <div className="bg-white rounded-lg shadow mb-6 overflow-hidden">
                <div className="p-4 border-b bg-gray-50">
                    <h3 className="font-semibold text-gray-700">Monthly Sales Summary</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead><tr className="border-b text-xs uppercase text-gray-500">
                            <th className="p-3 text-left">Month</th>
                            <th className="p-3 text-right">Orders</th>
                            <th className="p-3 text-right">Total Sales (₹)</th>
                        </tr></thead>
                        <tbody>
                            {Object.entries(monthlySummary).map(([month, data]) => (
                                <tr key={month} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium">{month}</td>
                                    <td className="p-3 text-right">{data.count}</td>
                                    <td className="p-3 text-right font-bold text-green-700">₹{data.total.toFixed(2)}</td>
                                </tr>
                            ))}
                            {Object.keys(monthlySummary).length === 0 && <tr><td colSpan={3} className="p-4 text-center text-gray-400">No data</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-3 mb-4 flex-wrap">
                <input
                    className="border p-2 rounded text-sm flex-1 min-w-40"
                    placeholder="Search by ID or Customer..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                {['all', 'pending', 'partial', 'paid'].map(s => (
                    <button key={s} onClick={() => setFilterStatus(s)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition ${filterStatus === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                ))}
            </div>

            {/* Sale Detail Modal */}
            {selectedSale && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Sale #{selectedSale.id}</h2>
                            <button onClick={() => setSelectedSale(null)} className="text-gray-400 hover:text-gray-600 text-2xl">✕</button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                            <div><span className="text-gray-500">Customer:</span> <span className="font-medium">{selectedSale.Customer?.name || 'Guest'}</span></div>
                            <div><span className="text-gray-500">Date:</span> <span className="font-medium">{new Date(selectedSale.date || selectedSale.createdAt).toLocaleDateString()}</span></div>
                            <div><span className="text-gray-500">Status:</span> <span className="font-medium capitalize">{selectedSale.status}</span></div>
                            <div><span className="text-gray-500">Payment:</span>
                                <span className={`ml-1 px-2 py-0.5 rounded text-xs font-bold ${selectedSale.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : selectedSale.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                    {selectedSale.paymentStatus}
                                </span>
                            </div>
                        </div>
                        <h3 className="font-semibold text-gray-700 mb-2 border-t pt-3">Items Purchased</h3>
                        <div className="space-y-2 mb-4">
                            {(selectedSale.SaleItems || []).map((item, i) => (
                                <div key={i} className="flex justify-between text-sm bg-gray-50 rounded p-2">
                                    <span>{item.Product?.name || `Product #${item.productId}`} × {item.quantity}</span>
                                    <span className="font-bold">₹{(item.quantity * Number(item.salePrice)).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="border-t pt-3 flex justify-between font-bold text-lg">
                            <span>Grand Total</span>
                            <span className="text-indigo-700">₹{Number(selectedSale.totalAmount).toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Sales Table */}
            <div className="bg-white rounded-lg shadow overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                            <th className="p-4">ID</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Customer</th>
                            <th className="p-4 text-right">Total</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Payment</th>
                            <th className="p-4">Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSales.length === 0 ? (
                            <tr><td colSpan={7} className="p-8 text-center text-gray-400">No sales records found</td></tr>
                        ) : filteredSales.map(s => (
                            <tr key={s.id} className="border-b hover:bg-gray-50 transition">
                                <td className="p-4 font-mono text-sm">#{s.id}</td>
                                <td className="p-4 text-sm text-gray-600">{new Date(s.date || s.createdAt).toLocaleDateString()}</td>
                                <td className="p-4 font-medium">{s.Customer?.name || 'Guest'}</td>
                                <td className="p-4 text-right font-bold">₹{Number(s.totalAmount).toFixed(2)}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${s.status === 'completed' ? 'bg-green-100 text-green-800' : s.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {s.status}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${s.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : s.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                        {s.paymentStatus}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <button onClick={() => setSelectedSale(s)}
                                        className="text-indigo-600 hover:text-indigo-800 text-sm underline">
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SalesManager;
