import React, { useEffect, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

const API = 'http://localhost:5000/api';

const emptyForm = {
    name: '', sku: '', costPrice: '', sellingPrice: '',
    stockQuantity: '', categoryId: '', imageUrl: '',
    description: '', color: '', size: '', lowStockThreshold: 10
};

const InventoryManager = () => {
    const [products, setProducts] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [categories, setCategories] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await axios.get(`${API}/products`);
            setProducts(res.data);
        } catch (error) { console.error(error); }
    };

    const fetchCategories = async () => {
        try {
            const res = await axios.get(`${API}/categories`);
            setCategories(res.data);
        } catch (error) { console.error(error); }
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingId) {
                await axios.put(`${API}/products/${editingId}`, form);
                alert('Product updated successfully!');
            } else {
                await axios.post(`${API}/products`, form);
                alert('Product added successfully!');
            }
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);
            fetchProducts();
        } catch (error) {
            alert('Failed: ' + (error.response?.data?.error || error.message));
        }
        setLoading(false);
    };

    const handleEdit = (p) => {
        setForm({
            name: p.name || '',
            sku: p.sku || '',
            costPrice: p.costPrice || '',
            sellingPrice: p.sellingPrice || '',
            stockQuantity: p.stockQuantity || '',
            categoryId: p.categoryId || '',
            imageUrl: p.imageUrl || '',
            description: p.description || '',
            color: p.color || '',
            size: p.size || '',
            lowStockThreshold: p.lowStockThreshold || 10
        });
        setEditingId(p.id);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setForm(emptyForm);
        setEditingId(null);
        setShowForm(false);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this product? This cannot be undone.')) {
            try {
                await axios.delete(`${API}/products/${id}`);
                fetchProducts();
            } catch (error) { alert('Delete failed: ' + error.message); }
        }
    };

    const downloadStockReport = () => {
        const ws = XLSX.utils.json_to_sheet(products.map(p => ({
            'ID': p.id,
            'Name': p.name,
            'SKU': p.sku || '',
            'Category': p.Category?.name || '',
            'Color': p.color || '',
            'Size': p.size || '',
            'Cost Price (₹)': p.costPrice,
            'Selling Price (₹)': p.sellingPrice,
            'Stock Qty': p.stockQuantity,
            'Low Stock Threshold': p.lowStockThreshold,
            'Stock Value (₹)': (p.stockQuantity * Number(p.costPrice)).toFixed(2),
            'Status': p.stockQuantity === 0 ? 'Out of Stock' : p.stockQuantity < p.lowStockThreshold ? 'Low Stock' : 'OK'
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
        XLSX.writeFile(wb, 'Inventory_Report.xlsx');
    };

    const filteredProducts = products.filter(p => {
        const matchSearch = !search ||
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            (p.sku || '').toLowerCase().includes(search.toLowerCase());
        const matchCat = !filterCategory || String(p.categoryId) === filterCategory;
        return matchSearch && matchCat;
    });

    const totalStockValue = products.reduce((s, p) => s + p.stockQuantity * Number(p.costPrice), 0);
    const lowStockCount = products.filter(p => p.stockQuantity < p.lowStockThreshold).length;
    const outOfStockCount = products.filter(p => p.stockQuantity === 0).length;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Inventory Manager</h1>
                <div className="flex gap-3">
                    <button onClick={downloadStockReport} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm">
                        📥 Export Excel
                    </button>
                    <button onClick={() => { setShowForm(!showForm); if (editingId) handleCancelEdit(); }}
                        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 text-sm">
                        {showForm && !editingId ? 'Cancel' : '+ Add Product'}
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-xs text-blue-500 font-semibold uppercase">Total Products</p>
                    <p className="text-2xl font-bold text-blue-700">{products.length}</p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-xs text-green-500 font-semibold uppercase">Stock Value</p>
                    <p className="text-2xl font-bold text-green-700">₹{totalStockValue.toFixed(0)}</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-xs text-yellow-500 font-semibold uppercase">Low Stock</p>
                    <p className="text-2xl font-bold text-yellow-700">{lowStockCount}</p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-xs text-red-500 font-semibold uppercase">Out of Stock</p>
                    <p className="text-2xl font-bold text-red-700">{outOfStockCount}</p>
                </div>
            </div>

            {/* Add/Edit Form */}
            {showForm && (
                <div className="bg-white p-6 rounded-lg shadow mb-6 border-l-4 border-indigo-500">
                    <h2 className="text-lg font-bold mb-4">{editingId ? `✏️ Edit Product #${editingId}` : '➕ Add New Product'}</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Product Name*</label>
                            <input name="name" placeholder="Product Name" value={form.name} onChange={handleChange} className="w-full border p-2 rounded" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">SKU / Code</label>
                            <input name="sku" placeholder="SKU Code" value={form.sku} onChange={handleChange} className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Category</label>
                            <select name="categoryId" value={form.categoryId} onChange={handleChange} className="w-full border p-2 rounded">
                                <option value="">Select Category</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Cost Price (₹)*</label>
                            <input name="costPrice" type="number" step="0.01" placeholder="0.00" value={form.costPrice} onChange={handleChange} className="w-full border p-2 rounded" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Selling Price (₹)*</label>
                            <input name="sellingPrice" type="number" step="0.01" placeholder="0.00" value={form.sellingPrice} onChange={handleChange} className="w-full border p-2 rounded" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Stock Quantity</label>
                            <input name="stockQuantity" type="number" placeholder="0" value={form.stockQuantity} onChange={handleChange} className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Low Stock Threshold</label>
                            <input name="lowStockThreshold" type="number" placeholder="10" value={form.lowStockThreshold} onChange={handleChange} className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Color / Variant</label>
                            <input name="color" placeholder="e.g. Red, Blue" value={form.color} onChange={handleChange} className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Size</label>
                            <input name="size" placeholder="e.g. S, M, L, XL" value={form.size} onChange={handleChange} className="w-full border p-2 rounded" />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Image URL</label>
                            <input name="imageUrl" placeholder="https://... (image URL)" value={form.imageUrl} onChange={handleChange} className="w-full border p-2 rounded" />
                        </div>
                        <div className="md:col-span-3">
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Description</label>
                            <textarea name="description" placeholder="Product description..." value={form.description} onChange={handleChange} rows={2} className="w-full border p-2 rounded" />
                        </div>
                        <div className="md:col-span-3 flex gap-3">
                            <button type="submit" disabled={loading}
                                className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 font-semibold disabled:opacity-50">
                                {loading ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}
                            </button>
                            {editingId && (
                                <button type="button" onClick={handleCancelEdit}
                                    className="bg-gray-200 text-gray-700 px-6 py-2 rounded hover:bg-gray-300 font-semibold">
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            )}

            {/* Filters */}
            <div className="flex gap-3 mb-4">
                <input
                    className="border p-2 rounded text-sm flex-1"
                    placeholder="Search by name or SKU..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <select className="border p-2 rounded text-sm" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
                </select>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-lg shadow overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                            <th className="p-4">Image</th>
                            <th className="p-4">Name / SKU</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Variant</th>
                            <th className="p-4 text-right">Cost</th>
                            <th className="p-4 text-right">Price</th>
                            <th className="p-4 text-center">Stock</th>
                            <th className="p-4 text-center">Status</th>
                            <th className="p-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.length === 0 ? (
                            <tr><td colSpan={9} className="p-8 text-center text-gray-400">No products found</td></tr>
                        ) : filteredProducts.map(p => {
                            const stockStatus = p.stockQuantity === 0 ? 'out' : p.stockQuantity < p.lowStockThreshold ? 'low' : 'ok';
                            return (
                                <tr key={p.id} className="border-b hover:bg-gray-50 transition">
                                    <td className="p-4">
                                        {p.imageUrl
                                            ? <img src={p.imageUrl} alt={p.name} className="h-12 w-12 object-cover rounded-lg shadow-sm"
                                                onError={e => { e.target.onerror = null; e.target.src = `https://picsum.photos/seed/inv${p.id}/48/48`; }} />
                                            : <img src={`https://picsum.photos/seed/inv${p.id}/48/48`} alt={p.name} className="h-12 w-12 object-cover rounded-lg shadow-sm" />
                                        }
                                    </td>
                                    <td className="p-4">
                                        <p className="font-semibold text-gray-800">{p.name}</p>
                                        <p className="text-xs text-gray-400">{p.sku || 'No SKU'}</p>
                                    </td>
                                    <td className="p-4 text-sm text-gray-600">{p.Category?.name || '—'}</td>
                                    <td className="p-4 text-sm text-gray-500">{[p.color, p.size].filter(Boolean).join(' / ') || '—'}</td>
                                    <td className="p-4 text-right text-sm">₹{Number(p.costPrice).toFixed(2)}</td>
                                    <td className="p-4 text-right font-semibold text-indigo-700">₹{Number(p.sellingPrice).toFixed(2)}</td>
                                    <td className="p-4 text-center font-bold text-gray-700">{p.stockQuantity}</td>
                                    <td className="p-4 text-center">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${stockStatus === 'ok' ? 'bg-green-100 text-green-700' : stockStatus === 'low' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                            {stockStatus === 'ok' ? 'OK' : stockStatus === 'low' ? '⚠️ Low' : '❌ Out'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className="flex gap-2 justify-center">
                                            <button onClick={() => handleEdit(p)} className="text-blue-500 hover:text-blue-700 text-sm font-medium">Edit</button>
                                            <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InventoryManager;
