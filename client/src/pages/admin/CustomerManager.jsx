import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api';

const CustomerManager = () => {
    const [customers, setCustomers] = useState([]);
    const [sales, setSales] = useState([]);
    const [form, setForm] = useState({ name: '', contact: '', email: '', address: '' });
    const [showForm, setShowForm] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchAll();
    }, []);

    const fetchAll = async () => {
        try {
            const [custRes, saleRes] = await Promise.all([
                axios.get(`${API}/customers`),
                axios.get(`${API}/sales`)
            ]);
            setCustomers(custRes.data);
            setSales(saleRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post(`${API}/customers`, form);
            alert('Customer added successfully!');
            setForm({ name: '', contact: '', email: '', address: '' });
            setShowForm(false);
            fetchAll();
        } catch (err) {
            alert('Error: ' + (err.response?.data?.error || err.message));
        }
        setLoading(false);
    };

    const getCustomerSales = (customerId) => {
        return sales.filter(s => s.customerId === customerId);
    };

    const getCustomerTotal = (customerId) => {
        return getCustomerSales(customerId).reduce((sum, s) => sum + Number(s.totalAmount), 0);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Customer Management</h1>
                <button onClick={() => setShowForm(!showForm)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
                    {showForm ? 'Cancel' : '+ Add Customer'}
                </button>
            </div>

            {showForm && (
                <div className="bg-white p-6 rounded-lg shadow mb-6 border-l-4 border-indigo-500">
                    <h2 className="text-lg font-bold mb-4">Add New Customer</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name*</label>
                            <input required type="text" placeholder="Full Name" value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                            <input type="text" placeholder="Phone Number" value={form.contact}
                                onChange={e => setForm({ ...form, contact: e.target.value })}
                                className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input type="email" placeholder="Email Address" value={form.email}
                                onChange={e => setForm({ ...form, email: e.target.value })}
                                className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                            <input type="text" placeholder="Address" value={form.address}
                                onChange={e => setForm({ ...form, address: e.target.value })}
                                className="w-full border p-2 rounded" />
                        </div>
                        <div className="md:col-span-2">
                            <button type="submit" disabled={loading}
                                className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 disabled:opacity-50">
                                {loading ? 'Saving...' : 'Add Customer'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Customer Detail Modal */}
            {selectedCustomer && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full mx-4">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">{selectedCustomer.name}</h2>
                            <button onClick={() => setSelectedCustomer(null)} className="text-gray-400 hover:text-gray-600 text-2xl">✕</button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                            <div><span className="text-gray-500">Contact:</span> <span className="font-medium">{selectedCustomer.contact || '—'}</span></div>
                            <div><span className="text-gray-500">Email:</span> <span className="font-medium">{selectedCustomer.email || '—'}</span></div>
                            <div><span className="text-gray-500">Total Purchases:</span> <span className="font-bold text-indigo-600">₹{getCustomerTotal(selectedCustomer.id).toFixed(2)}</span></div>
                            <div><span className="text-gray-500">Orders:</span> <span className="font-medium">{getCustomerSales(selectedCustomer.id).length}</span></div>
                        </div>
                        <h3 className="font-semibold text-gray-700 mb-2 border-t pt-3">Purchase History</h3>
                        <div className="max-h-60 overflow-y-auto space-y-2">
                            {getCustomerSales(selectedCustomer.id).length === 0 ? (
                                <p className="text-gray-400 text-sm text-center py-4">No purchases yet</p>
                            ) : getCustomerSales(selectedCustomer.id).map(s => (
                                <div key={s.id} className="flex justify-between items-center bg-gray-50 rounded p-2 text-sm">
                                    <span className="text-gray-600">Sale #{s.id} — {new Date(s.date || s.createdAt).toLocaleDateString()}</span>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold">₹{Number(s.totalAmount).toFixed(2)}</span>
                                        <span className={`px-1.5 py-0.5 rounded text-xs ${s.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : s.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                            {s.paymentStatus}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {customers.map(c => {
                    const custSales = getCustomerSales(c.id);
                    const custTotal = getCustomerTotal(c.id);
                    return (
                        <div key={c.id} onClick={() => setSelectedCustomer(c)}
                            className="bg-white p-5 rounded-lg shadow hover:shadow-md cursor-pointer transition border hover:border-indigo-300">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg">
                                    {c.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800">{c.name}</h3>
                                    <p className="text-xs text-gray-400">{c.contact || 'No contact'}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <div className="bg-gray-50 rounded p-2">
                                    <p className="text-xs text-gray-500">Total Orders</p>
                                    <p className="font-bold text-gray-700">{custSales.length}</p>
                                </div>
                                <div className="bg-indigo-50 rounded p-2">
                                    <p className="text-xs text-indigo-500">Total Spent</p>
                                    <p className="font-bold text-indigo-700">₹{custTotal.toFixed(2)}</p>
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 mt-2">{c.email || 'No email'}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CustomerManager;
