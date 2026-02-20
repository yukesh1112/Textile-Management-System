import React, { useEffect, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

const API = 'http://localhost:5000/api';

const PaymentManager = () => {
    const [payments, setPayments] = useState([]);
    const [sales, setSales] = useState([]);
    const [purchases, setPurchases] = useState([]);
    const [tab, setTab] = useState('all');
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        referenceType: 'sale',
        referenceId: '',
        amount: '',
        method: 'cash',
        remarks: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchAll();
    }, []);

    const fetchAll = async () => {
        try {
            const [payRes, saleRes, purRes] = await Promise.all([
                axios.get(`${API}/payments`),
                axios.get(`${API}/sales`),
                axios.get(`${API}/purchases`)
            ]);
            setPayments(payRes.data);
            setSales(saleRes.data);
            setPurchases(purRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post(`${API}/payments`, form);
            alert('Payment recorded successfully!');
            setForm({ referenceType: 'sale', referenceId: '', amount: '', method: 'cash', remarks: '' });
            setShowForm(false);
            fetchAll();
        } catch (err) {
            alert('Error: ' + (err.response?.data?.error || err.message));
        }
        setLoading(false);
    };

    // Calculate pending amounts
    const pendingSales = sales.filter(s => s.paymentStatus !== 'paid').map(s => {
        const paid = payments.filter(p => p.referenceType === 'sale' && p.referenceId === s.id)
            .reduce((sum, p) => sum + Number(p.amount), 0);
        return { ...s, paid, pending: Number(s.totalAmount) - paid };
    }).filter(s => s.pending > 0);

    const pendingPurchases = purchases.filter(p => p.status === 'completed').map(p => {
        const paid = payments.filter(pay => pay.referenceType === 'purchase' && pay.referenceId === p.id)
            .reduce((sum, pay) => sum + Number(pay.amount), 0);
        return { ...p, paid, pending: Number(p.totalAmount) - paid };
    }).filter(p => p.pending > 0);

    const filteredPayments = tab === 'all' ? payments
        : payments.filter(p => p.referenceType === tab);

    const totalIncoming = payments.filter(p => p.referenceType === 'sale').reduce((s, p) => s + Number(p.amount), 0);
    const totalOutgoing = payments.filter(p => p.referenceType === 'purchase').reduce((s, p) => s + Number(p.amount), 0);
    const totalPendingSales = pendingSales.reduce((s, p) => s + p.pending, 0);
    const totalPendingPurchases = pendingPurchases.reduce((s, p) => s + p.pending, 0);

    const downloadPaymentReport = () => {
        const data = payments.map(p => ({
            ID: p.id,
            Type: p.referenceType === 'sale' ? 'Customer Payment (IN)' : 'Supplier Payment (OUT)',
            ReferenceID: p.referenceId,
            Amount: p.amount,
            Method: p.method,
            Date: new Date(p.paymentDate || p.createdAt).toLocaleDateString(),
            Remarks: p.remarks || ''
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Payments');

        // Pending Summary Sheet
        const pendingData = [
            ...pendingSales.map(s => ({ Type: 'Customer', Reference: `Sale #${s.id}`, Paid: s.paid, Pending: s.pending })),
            ...pendingPurchases.map(p => ({ Type: 'Supplier', Reference: `Purchase #${p.id}`, Paid: p.paid, Pending: p.pending }))
        ];
        const ws2 = XLSX.utils.json_to_sheet(pendingData);
        XLSX.utils.book_append_sheet(wb, ws2, 'Pending Payments');
        XLSX.writeFile(wb, 'Payment_Report.xlsx');
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Payment Management</h1>
                <div className="flex gap-3">
                    <button onClick={downloadPaymentReport} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm">
                        📥 Download Report
                    </button>
                    <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 text-sm">
                        {showForm ? 'Cancel' : '+ Record Payment'}
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                    <p className="text-xs text-green-600 font-semibold uppercase">Total Incoming</p>
                    <p className="text-2xl font-bold text-green-700">₹{totalIncoming.toFixed(2)}</p>
                    <p className="text-xs text-green-500">From Customers</p>
                </div>
                <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                    <p className="text-xs text-red-600 font-semibold uppercase">Total Outgoing</p>
                    <p className="text-2xl font-bold text-red-700">₹{totalOutgoing.toFixed(2)}</p>
                    <p className="text-xs text-red-500">To Suppliers</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                    <p className="text-xs text-yellow-600 font-semibold uppercase">Customer Pending</p>
                    <p className="text-2xl font-bold text-yellow-700">₹{totalPendingSales.toFixed(2)}</p>
                    <p className="text-xs text-yellow-500">{pendingSales.length} sales</p>
                </div>
                <div className="bg-orange-50 border border-orange-200 p-4 rounded-lg">
                    <p className="text-xs text-orange-600 font-semibold uppercase">Supplier Pending</p>
                    <p className="text-2xl font-bold text-orange-700">₹{totalPendingPurchases.toFixed(2)}</p>
                    <p className="text-xs text-orange-500">{pendingPurchases.length} purchases</p>
                </div>
            </div>

            {/* Record Payment Form */}
            {showForm && (
                <div className="bg-white p-6 rounded-lg shadow mb-6 border-l-4 border-indigo-500">
                    <h2 className="text-lg font-bold mb-4">Record New Payment</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Type</label>
                            <select className="w-full border p-2 rounded" value={form.referenceType}
                                onChange={e => setForm({ ...form, referenceType: e.target.value, referenceId: '' })}>
                                <option value="sale">Customer Payment (Incoming)</option>
                                <option value="purchase">Supplier Payment (Outgoing)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                {form.referenceType === 'sale' ? 'Select Sale' : 'Select Purchase'}
                            </label>
                            <select className="w-full border p-2 rounded" required value={form.referenceId}
                                onChange={e => {
                                    const val = e.target.value;
                                    setForm({ ...form, referenceId: val });
                                    // Auto-fill pending amount
                                    if (form.referenceType === 'sale') {
                                        const s = pendingSales.find(s => s.id === parseInt(val));
                                        if (s) setForm(prev => ({ ...prev, referenceId: val, amount: s.pending.toFixed(2) }));
                                    } else {
                                        const p = pendingPurchases.find(p => p.id === parseInt(val));
                                        if (p) setForm(prev => ({ ...prev, referenceId: val, amount: p.pending.toFixed(2) }));
                                    }
                                }}>
                                <option value="">-- Select --</option>
                                {form.referenceType === 'sale'
                                    ? pendingSales.map(s => <option key={s.id} value={s.id}>Sale #{s.id} — Pending ₹{s.pending.toFixed(2)}</option>)
                                    : pendingPurchases.map(p => <option key={p.id} value={p.id}>Purchase #{p.id} — Pending ₹{p.pending.toFixed(2)}</option>)
                                }
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                            <input type="number" step="0.01" required placeholder="Amount" value={form.amount}
                                onChange={e => setForm({ ...form, amount: e.target.value })}
                                className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                            <select className="w-full border p-2 rounded" value={form.method}
                                onChange={e => setForm({ ...form, method: e.target.value })}>
                                <option value="cash">Cash</option>
                                <option value="card">Card</option>
                                <option value="upi">UPI</option>
                                <option value="bank_transfer">Bank Transfer</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Remarks (Optional)</label>
                            <input type="text" placeholder="Remarks" value={form.remarks}
                                onChange={e => setForm({ ...form, remarks: e.target.value })}
                                className="w-full border p-2 rounded" />
                        </div>
                        <div className="flex items-end">
                            <button type="submit" disabled={loading}
                                className="w-full bg-indigo-600 text-white py-2 rounded font-semibold hover:bg-indigo-700 disabled:opacity-50">
                                {loading ? 'Saving...' : 'Record Payment'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Pending Summary */}
            {pendingSales.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6">
                    <h3 className="font-bold text-yellow-800 mb-3">⚠️ Pending Customer Payments</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {pendingSales.map(s => (
                            <div key={s.id} className="bg-white p-3 rounded border border-yellow-200">
                                <p className="font-semibold text-sm">Sale #{s.id}</p>
                                <p className="text-xs text-gray-500">Total: ₹{Number(s.totalAmount).toFixed(2)}</p>
                                <p className="text-xs text-green-600">Paid: ₹{s.paid.toFixed(2)}</p>
                                <p className="text-sm font-bold text-red-600">Pending: ₹{s.pending.toFixed(2)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Payments Table */}
            <div className="bg-white rounded-lg shadow">
                <div className="p-4 border-b flex gap-3">
                    {['all', 'sale', 'purchase'].map(t => (
                        <button key={t} onClick={() => setTab(t)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${tab === t ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                            {t === 'all' ? 'All Payments' : t === 'sale' ? '💰 Customer (IN)' : '🏭 Supplier (OUT)'}
                        </button>
                    ))}
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                                <th className="p-4">ID</th>
                                <th className="p-4">Type</th>
                                <th className="p-4">Reference</th>
                                <th className="p-4">Amount</th>
                                <th className="p-4">Method</th>
                                <th className="p-4">Date</th>
                                <th className="p-4">Remarks</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.length === 0 ? (
                                <tr><td colSpan={7} className="p-8 text-center text-gray-400">No payments found</td></tr>
                            ) : filteredPayments.map(p => (
                                <tr key={p.id} className="border-b hover:bg-gray-50 transition">
                                    <td className="p-4 font-mono text-sm">#{p.id}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${p.referenceType === 'sale' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {p.referenceType === 'sale' ? '↓ Incoming' : '↑ Outgoing'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-gray-600">{p.referenceType === 'sale' ? `Sale #${p.referenceId}` : `Purchase #${p.referenceId}`}</td>
                                    <td className="p-4 font-bold text-gray-800">₹{Number(p.amount).toFixed(2)}</td>
                                    <td className="p-4 capitalize text-sm">{p.method?.replace('_', ' ')}</td>
                                    <td className="p-4 text-sm text-gray-500">{new Date(p.paymentDate || p.createdAt).toLocaleDateString()}</td>
                                    <td className="p-4 text-sm text-gray-400">{p.remarks || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PaymentManager;
