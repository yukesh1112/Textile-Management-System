import React, { useEffect, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

const API = 'http://localhost:5000/api';

const ReportsManager = () => {
    const [sales, setSales] = useState([]);
    const [products, setProducts] = useState([]);
    const [payments, setPayments] = useState([]);
    const [purchases, setPurchases] = useState([]);
    const [activeReport, setActiveReport] = useState('sales');
    const [dateRange, setDateRange] = useState({ from: '', to: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAll();
    }, []);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [salesRes, prodRes, payRes, purRes] = await Promise.all([
                axios.get(`${API}/sales`),
                axios.get(`${API}/products`),
                axios.get(`${API}/payments`),
                axios.get(`${API}/purchases`)
            ]);
            setSales(salesRes.data);
            setProducts(prodRes.data);
            setPayments(payRes.data);
            setPurchases(purRes.data);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const filterByDate = (data, dateField = 'createdAt') => {
        if (!dateRange.from && !dateRange.to) return data;
        return data.filter(item => {
            const itemDate = new Date(item[dateField] || item.date || item.createdAt);
            const from = dateRange.from ? new Date(dateRange.from) : null;
            const to = dateRange.to ? new Date(dateRange.to + 'T23:59:59') : null;
            if (from && itemDate < from) return false;
            if (to && itemDate > to) return false;
            return true;
        });
    };

    // ─── Sales Report Data ───────────────────────────────
    const filteredSales = filterByDate(sales);
    const totalSalesValue = filteredSales.reduce((s, sale) => s + Number(sale.totalAmount), 0);
    const monthlySales = filteredSales.reduce((acc, sale) => {
        const month = new Date(sale.date || sale.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
        acc[month] = (acc[month] || 0) + Number(sale.totalAmount);
        return acc;
    }, {});

    // Top selling products
    const productSaleMap = {};
    filteredSales.forEach(sale => {
        (sale.SaleItems || []).forEach(item => {
            const name = item.Product?.name || `Product #${item.productId}`;
            if (!productSaleMap[name]) productSaleMap[name] = { qty: 0, revenue: 0 };
            productSaleMap[name].qty += item.quantity;
            productSaleMap[name].revenue += item.quantity * Number(item.salePrice);
        });
    });
    const topProducts = Object.entries(productSaleMap)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.revenue - a.revenue);

    // ─── Stock Report Data ────────────────────────────────
    const stockValue = products.reduce((s, p) => s + p.stockQuantity * Number(p.costPrice), 0);
    const lowStockProducts = products.filter(p => p.stockQuantity < p.lowStockThreshold);
    const outOfStock = products.filter(p => p.stockQuantity === 0);

    // ─── Payment Report Data ──────────────────────────────
    const filteredPayments = filterByDate(payments, 'paymentDate');
    const totalIncoming = filteredPayments.filter(p => p.referenceType === 'sale').reduce((s, p) => s + Number(p.amount), 0);
    const totalOutgoing = filteredPayments.filter(p => p.referenceType === 'purchase').reduce((s, p) => s + Number(p.amount), 0);

    // Pending from Sales
    const pendingSalesAmounts = sales.filter(s => s.paymentStatus !== 'paid')
        .map(s => {
            const paid = payments.filter(p => p.referenceType === 'sale' && p.referenceId === s.id)
                .reduce((sum, p) => sum + Number(p.amount), 0);
            return { id: s.id, total: Number(s.totalAmount), paid, pending: Number(s.totalAmount) - paid };
        }).filter(s => s.pending > 0);

    // ─── Download Functions ───────────────────────────────
    const downloadSalesReport = () => {
        const ws1 = XLSX.utils.json_to_sheet(filteredSales.map(s => ({
            'Sale ID': s.id,
            'Date': new Date(s.date || s.createdAt).toLocaleDateString(),
            'Customer': s.Customer?.name || 'Guest',
            'Total Amount (₹)': Number(s.totalAmount).toFixed(2),
            'Status': s.status,
            'Payment Status': s.paymentStatus
        })));
        const ws2 = XLSX.utils.json_to_sheet(Object.entries(monthlySales).map(([month, amount]) => ({
            'Month': month, 'Sales Amount (₹)': amount.toFixed(2)
        })));
        const ws3 = XLSX.utils.json_to_sheet(topProducts.map(p => ({
            'Product': p.name, 'Qty Sold': p.qty, 'Revenue (₹)': p.revenue.toFixed(2)
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws1, 'All Sales');
        XLSX.utils.book_append_sheet(wb, ws2, 'Monthly Summary');
        XLSX.utils.book_append_sheet(wb, ws3, 'Top Products');
        XLSX.writeFile(wb, 'Sales_Report.xlsx');
    };

    const downloadStockReport = () => {
        const ws1 = XLSX.utils.json_to_sheet(products.map(p => ({
            'Product ID': p.id,
            'Name': p.name,
            'SKU': p.sku || '—',
            'Category': p.Category?.name || '—',
            'Stock Qty': p.stockQuantity,
            'Low Stock Threshold': p.lowStockThreshold,
            'Cost Price (₹)': Number(p.costPrice).toFixed(2),
            'Selling Price (₹)': Number(p.sellingPrice).toFixed(2),
            'Stock Value (₹)': (p.stockQuantity * Number(p.costPrice)).toFixed(2),
            'Status': p.stockQuantity === 0 ? 'Out of Stock' : p.stockQuantity < p.lowStockThreshold ? 'Low Stock' : 'OK'
        })));
        const ws2 = XLSX.utils.json_to_sheet(lowStockProducts.map(p => ({
            'Product': p.name,
            'Current Stock': p.stockQuantity,
            'Min Required': p.lowStockThreshold,
            'Shortage': p.lowStockThreshold - p.stockQuantity
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws1, 'Stock Report');
        XLSX.utils.book_append_sheet(wb, ws2, 'Low Stock Alert');
        XLSX.writeFile(wb, 'Stock_Report.xlsx');
    };

    const downloadPaymentReport = () => {
        const ws1 = XLSX.utils.json_to_sheet(filteredPayments.map(p => ({
            'Payment ID': p.id,
            'Type': p.referenceType === 'sale' ? 'Incoming (Customer)' : 'Outgoing (Supplier)',
            'Reference': `${p.referenceType === 'sale' ? 'Sale' : 'Purchase'} #${p.referenceId}`,
            'Amount (₹)': Number(p.amount).toFixed(2),
            'Method': p.method,
            'Date': new Date(p.paymentDate || p.createdAt).toLocaleDateString(),
            'Remarks': p.remarks || ''
        })));
        const ws2 = XLSX.utils.json_to_sheet(pendingSalesAmounts.map(s => ({
            'Sale ID': s.id,
            'Total (₹)': s.total.toFixed(2),
            'Paid (₹)': s.paid.toFixed(2),
            'Pending (₹)': s.pending.toFixed(2)
        })));
        const ws3 = XLSX.utils.json_to_sheet([
            { 'Category': 'Total Incoming (Customer Payments)', 'Amount (₹)': totalIncoming.toFixed(2) },
            { 'Category': 'Total Outgoing (Supplier Payments)', 'Amount (₹)': totalOutgoing.toFixed(2) },
            { 'Category': 'Net Cash Flow', 'Amount (₹)': (totalIncoming - totalOutgoing).toFixed(2) }
        ]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws1, 'All Payments');
        XLSX.utils.book_append_sheet(wb, ws2, 'Pending Payments');
        XLSX.utils.book_append_sheet(wb, ws3, 'Summary');
        XLSX.writeFile(wb, 'Payment_Report.xlsx');
    };

    const downloadPurchaseReport = () => {
        const ws1 = XLSX.utils.json_to_sheet(purchases.map(p => ({
            'Purchase ID': p.id,
            'Supplier': p.Supplier?.name || '—',
            'Date': new Date(p.createdAt).toLocaleDateString(),
            'Items': p.PurchaseItems?.length || 0,
            'Total Amount (₹)': Number(p.totalAmount).toFixed(2),
            'Status': p.status
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws1, 'Purchase Report');
        XLSX.writeFile(wb, 'Purchase_Report.xlsx');
    };

    if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>;

    return (
        <div>
            <h1 className="text-2xl font-bold mb-2">Reports & Analytics</h1>
            <p className="text-gray-500 mb-6">Download Excel reports for Sales, Stock, Payments and Purchases.</p>

            {/* Date Filter */}
            <div className="bg-white p-4 rounded-lg shadow mb-6 flex flex-wrap gap-4 items-end">
                <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">From Date</label>
                    <input type="date" value={dateRange.from} onChange={e => setDateRange({ ...dateRange, from: e.target.value })}
                        className="border p-2 rounded text-sm" />
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">To Date</label>
                    <input type="date" value={dateRange.to} onChange={e => setDateRange({ ...dateRange, to: e.target.value })}
                        className="border p-2 rounded text-sm" />
                </div>
                <button onClick={() => setDateRange({ from: '', to: '' })}
                    className="px-4 py-2 text-sm bg-gray-100 rounded hover:bg-gray-200 text-gray-600">
                    Clear Filter
                </button>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6 flex-wrap">
                {[
                    { key: 'sales', label: '📊 Sales Report' },
                    { key: 'stock', label: '📦 Stock Report' },
                    { key: 'payment', label: '💳 Payment Report' },
                    { key: 'purchase', label: '🏭 Purchase Report' }
                ].map(tab => (
                    <button key={tab.key} onClick={() => setActiveReport(tab.key)}
                        className={`px-5 py-2 rounded-full text-sm font-medium transition ${activeReport === tab.key
                            ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ── SALES REPORT ── */}
            {activeReport === 'sales' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold">Sales Report</h2>
                        <button onClick={downloadSalesReport}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm flex items-center gap-2">
                            📥 Download Excel
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-green-600 font-semibold uppercase">Total Sales</p>
                            <p className="text-3xl font-bold text-green-700">₹{totalSalesValue.toFixed(2)}</p>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-blue-600 font-semibold uppercase">Total Orders</p>
                            <p className="text-3xl font-bold text-blue-700">{filteredSales.length}</p>
                        </div>
                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-purple-600 font-semibold uppercase">Avg Order Value</p>
                            <p className="text-3xl font-bold text-purple-700">₹{filteredSales.length > 0 ? (totalSalesValue / filteredSales.length).toFixed(2) : '0.00'}</p>
                        </div>
                    </div>

                    {/* Monthly Summary */}
                    <div className="bg-white rounded-lg shadow mb-6 overflow-hidden">
                        <div className="p-4 border-b bg-gray-50">
                            <h3 className="font-semibold text-gray-700">Monthly Sales Summary</h3>
                        </div>
                        <table className="w-full">
                            <thead><tr className="border-b text-xs uppercase text-gray-500 bg-gray-50"><th className="p-3 text-left">Month</th><th className="p-3 text-right">Sales Amount</th></tr></thead>
                            <tbody>
                                {Object.entries(monthlySales).map(([month, amount]) => (
                                    <tr key={month} className="border-b hover:bg-gray-50">
                                        <td className="p-3 font-medium">{month}</td>
                                        <td className="p-3 text-right font-bold text-green-700">₹{amount.toFixed(2)}</td>
                                    </tr>
                                ))}
                                {Object.keys(monthlySales).length === 0 && <tr><td colSpan={2} className="p-6 text-center text-gray-400">No data</td></tr>}
                            </tbody>
                        </table>
                    </div>

                    {/* Top Products */}
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <div className="p-4 border-b bg-gray-50">
                            <h3 className="font-semibold text-gray-700">Top Selling Products</h3>
                        </div>
                        <table className="w-full">
                            <thead><tr className="border-b text-xs uppercase text-gray-500"><th className="p-3 text-left">Product</th><th className="p-3 text-right">Qty Sold</th><th className="p-3 text-right">Revenue</th></tr></thead>
                            <tbody>
                                {topProducts.map((p, i) => (
                                    <tr key={i} className="border-b hover:bg-gray-50">
                                        <td className="p-3 font-medium">{p.name}</td>
                                        <td className="p-3 text-right">{p.qty}</td>
                                        <td className="p-3 text-right font-bold text-green-700">₹{p.revenue.toFixed(2)}</td>
                                    </tr>
                                ))}
                                {topProducts.length === 0 && <tr><td colSpan={3} className="p-6 text-center text-gray-400">No sales data available</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ── STOCK REPORT ── */}
            {activeReport === 'stock' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold">Stock Report</h2>
                        <button onClick={downloadStockReport}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm flex items-center gap-2">
                            📥 Download Excel
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-blue-600 font-semibold uppercase">Total Products</p>
                            <p className="text-3xl font-bold text-blue-700">{products.length}</p>
                        </div>
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-green-600 font-semibold uppercase">Total Stock Value</p>
                            <p className="text-3xl font-bold text-green-700">₹{stockValue.toFixed(2)}</p>
                        </div>
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-red-600 font-semibold uppercase">Low Stock / Out</p>
                            <p className="text-3xl font-bold text-red-700">{lowStockProducts.length} / {outOfStock.length}</p>
                        </div>
                    </div>
                    {lowStockProducts.length > 0 && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                            <h3 className="font-bold text-red-700 mb-3">⚠️ Low Stock Alert</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {lowStockProducts.map(p => (
                                    <div key={p.id} className="bg-white border border-red-200 rounded p-2 text-sm">
                                        <p className="font-semibold truncate">{p.name}</p>
                                        <p className="text-red-600">Stock: {p.stockQuantity} / Min: {p.lowStockThreshold}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="bg-white rounded-lg shadow overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead><tr className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                                <th className="p-3 text-left">Product</th>
                                <th className="p-3 text-left">SKU</th>
                                <th className="p-3 text-left">Category</th>
                                <th className="p-3 text-right">Stock</th>
                                <th className="p-3 text-right">Cost Price</th>
                                <th className="p-3 text-right">Stock Value</th>
                                <th className="p-3 text-center">Status</th>
                            </tr></thead>
                            <tbody>
                                {products.map(p => {
                                    const status = p.stockQuantity === 0 ? 'out' : p.stockQuantity < p.lowStockThreshold ? 'low' : 'ok';
                                    return (
                                        <tr key={p.id} className="border-b hover:bg-gray-50">
                                            <td className="p-3 font-medium">{p.name}</td>
                                            <td className="p-3 text-gray-500">{p.sku || '—'}</td>
                                            <td className="p-3 text-gray-500">{p.Category?.name || '—'}</td>
                                            <td className="p-3 text-right font-bold">{p.stockQuantity}</td>
                                            <td className="p-3 text-right">₹{Number(p.costPrice).toFixed(2)}</td>
                                            <td className="p-3 text-right font-bold text-blue-700">₹{(p.stockQuantity * Number(p.costPrice)).toFixed(2)}</td>
                                            <td className="p-3 text-center">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${status === 'ok' ? 'bg-green-100 text-green-700' : status === 'low' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                                    {status === 'ok' ? 'OK' : status === 'low' ? 'Low' : 'Out'}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ── PAYMENT REPORT ── */}
            {activeReport === 'payment' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold">Payment Report</h2>
                        <button onClick={downloadPaymentReport}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm flex items-center gap-2">
                            📥 Download Excel
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-green-600 font-semibold uppercase">Total Received</p>
                            <p className="text-3xl font-bold text-green-700">₹{totalIncoming.toFixed(2)}</p>
                        </div>
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-red-600 font-semibold uppercase">Total Paid Out</p>
                            <p className="text-3xl font-bold text-red-700">₹{totalOutgoing.toFixed(2)}</p>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-blue-600 font-semibold uppercase">Net Cash Flow</p>
                            <p className={`text-3xl font-bold ${totalIncoming - totalOutgoing >= 0 ? 'text-blue-700' : 'text-red-700'}`}>₹{(totalIncoming - totalOutgoing).toFixed(2)}</p>
                        </div>
                    </div>
                    {pendingSalesAmounts.length > 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                            <h3 className="font-bold text-yellow-800 mb-3">⏳ Pending Customer Payments ({pendingSalesAmounts.length})</h3>
                            <table className="w-full text-sm">
                                <thead><tr className="text-xs uppercase text-gray-500"><th className="p-2 text-left">Sale ID</th><th className="p-2 text-right">Total</th><th className="p-2 text-right">Paid</th><th className="p-2 text-right">Pending</th></tr></thead>
                                <tbody>
                                    {pendingSalesAmounts.map(s => (
                                        <tr key={s.id} className="border-t">
                                            <td className="p-2">Sale #{s.id}</td>
                                            <td className="p-2 text-right">₹{s.total.toFixed(2)}</td>
                                            <td className="p-2 text-right text-green-700">₹{s.paid.toFixed(2)}</td>
                                            <td className="p-2 text-right font-bold text-red-700">₹{s.pending.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <div className="bg-white rounded-lg shadow overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead><tr className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                                <th className="p-3 text-left">ID</th>
                                <th className="p-3 text-left">Type</th>
                                <th className="p-3 text-left">Reference</th>
                                <th className="p-3 text-right">Amount</th>
                                <th className="p-3 text-left">Method</th>
                                <th className="p-3 text-left">Date</th>
                            </tr></thead>
                            <tbody>
                                {filteredPayments.map(p => (
                                    <tr key={p.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3 font-mono">#{p.id}</td>
                                        <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-bold ${p.referenceType === 'sale' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{p.referenceType === 'sale' ? '↓ IN' : '↑ OUT'}</span></td>
                                        <td className="p-3 text-gray-500">{p.referenceType === 'sale' ? `Sale #${p.referenceId}` : `Purchase #${p.referenceId}`}</td>
                                        <td className="p-3 text-right font-bold">₹{Number(p.amount).toFixed(2)}</td>
                                        <td className="p-3 capitalize">{p.method?.replace('_', ' ')}</td>
                                        <td className="p-3 text-gray-500">{new Date(p.paymentDate || p.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                                {filteredPayments.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-gray-400">No payment records</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ── PURCHASE REPORT ── */}
            {activeReport === 'purchase' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold">Purchase Report</h2>
                        <button onClick={downloadPurchaseReport}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm flex items-center gap-2">
                            📥 Download Excel
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-orange-600 font-semibold uppercase">Total Purchases</p>
                            <p className="text-3xl font-bold text-orange-700">{purchases.length}</p>
                        </div>
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-green-600 font-semibold uppercase">Total Spent</p>
                            <p className="text-3xl font-bold text-green-700">₹{purchases.reduce((s, p) => s + Number(p.totalAmount), 0).toFixed(2)}</p>
                        </div>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                            <p className="text-xs text-yellow-600 font-semibold uppercase">Pending Orders</p>
                            <p className="text-3xl font-bold text-yellow-700">{purchases.filter(p => p.status === 'pending').length}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead><tr className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                                <th className="p-3 text-left">ID</th>
                                <th className="p-3 text-left">Supplier</th>
                                <th className="p-3 text-left">Date</th>
                                <th className="p-3 text-right">Items</th>
                                <th className="p-3 text-right">Total</th>
                                <th className="p-3 text-center">Status</th>
                            </tr></thead>
                            <tbody>
                                {purchases.map(p => (
                                    <tr key={p.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3 font-mono">#{p.id}</td>
                                        <td className="p-3 font-medium">{p.Supplier?.name || '—'}</td>
                                        <td className="p-3 text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                                        <td className="p-3 text-right">{p.PurchaseItems?.length || 0}</td>
                                        <td className="p-3 text-right font-bold">₹{Number(p.totalAmount).toFixed(2)}</td>
                                        <td className="p-3 text-center"><span className={`px-2 py-0.5 rounded-full text-xs font-bold ${p.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.status}</span></td>
                                    </tr>
                                ))}
                                {purchases.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-gray-400">No purchase records</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReportsManager;
