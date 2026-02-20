import React, { useEffect, useState } from 'react';
import axios from 'axios';

const PurchaseManager = () => {
    const [purchases, setPurchases] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [products, setProducts] = useState([]);

    // Form State
    const [supplierId, setSupplierId] = useState('');
    const [cart, setCart] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState('');
    const [quantity, setQuantity] = useState('');
    const [costPrice, setCostPrice] = useState('');

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const [purRes, supRes, prodRes] = await Promise.all([
                axios.get('http://localhost:5000/api/purchases'),
                axios.get('http://localhost:5000/api/suppliers'),
                axios.get('http://localhost:5000/api/products')
            ]);
            setPurchases(purRes.data);
            setSuppliers(supRes.data);
            setProducts(prodRes.data);
        } catch (error) {
            console.error("Error fetching data", error);
        }
    };

    const addItemToCart = () => {
        if (!selectedProduct || !quantity || !costPrice) {
            alert("Please select product, quantity and cost");
            return;
        }
        const product = products.find(p => p.id === parseInt(selectedProduct));
        const newItem = {
            productId: product.id,
            name: product.name,
            quantity: parseInt(quantity),
            costPrice: parseFloat(costPrice),
            total: parseInt(quantity) * parseFloat(costPrice)
        };
        setCart([...cart, newItem]);
        setSelectedProduct('');
        setQuantity('');
        setCostPrice('');
    };

    const removeItem = (index) => {
        const newCart = [...cart];
        newCart.splice(index, 1);
        setCart(newCart);
    };

    const handleCreatePurchase = async () => {
        if (!supplierId || cart.length === 0) {
            alert("Please select supplier and add items");
            return;
        }

        const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);

        const payload = {
            supplierId,
            items: cart,
            totalAmount,
            status: 'pending' // Default to pending
        };

        try {
            await axios.post('http://localhost:5000/api/purchases', payload);
            alert("Purchase Order Created Successfully!");
            setCart([]);
            setSupplierId('');
            fetchInitialData(); // Refresh list
        } catch (error) {
            console.error(error);
            alert("Failed to create purchase");
        }
    };

    const updateStatus = async (id, status) => {
        try {
            if (!window.confirm(`Mark purchase #${id} as ${status}? This will update stock.`)) return;
            await axios.put(`http://localhost:5000/api/purchases/${id}/status`, { status });
            fetchInitialData();
        } catch (error) {
            alert("Error updating status: " + error.message);
        }
    }

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Purchase Management</h1>

            {/* Create Purchase Section */}
            <div className="bg-white p-6 rounded shadow mb-8">
                <h2 className="text-lg font-bold mb-4 border-b pb-2">Create Purchase Order</h2>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div className="md:col-span-1">
                        <label className="block text-sm font-medium text-gray-700">Select Supplier</label>
                        <select
                            className="w-full border p-2 rounded mt-1"
                            value={supplierId}
                            onChange={(e) => setSupplierId(e.target.value)}
                        >
                            <option value="">-- Select Supplier --</option>
                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-gray-50 p-4 rounded border">
                    <div className="md:col-span-1">
                        <label className="block text-xs font-bold text-gray-500 uppercase">Product</label>
                        <select
                            className="w-full border p-2 rounded mt-1"
                            value={selectedProduct}
                            onChange={(e) => {
                                setSelectedProduct(e.target.value);
                                const p = products.find(prod => prod.id == e.target.value);
                                if (p) setCostPrice(p.costPrice); // Auto-fill cost
                            }}
                        >
                            <option value="">-- Select Product --</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stockQuantity})</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase">Quantity</label>
                        <input
                            type="number"
                            className="w-full border p-2 rounded mt-1"
                            placeholder="Qty"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase">Unit Cost (₹)</label>
                        <input
                            type="number"
                            className="w-full border p-2 rounded mt-1"
                            placeholder="Cost"
                            value={costPrice}
                            onChange={(e) => setCostPrice(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={addItemToCart}
                        className="bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700 font-medium"
                    >
                        Add Item
                    </button>
                </div>

                {/* Cart Table */}
                {cart.length > 0 && (
                    <div className="mt-4">
                        <table className="w-full text-sm text-left border">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="p-2">Product</th>
                                    <th className="p-2">Qty</th>
                                    <th className="p-2">Cost</th>
                                    <th className="p-2">Total</th>
                                    <th className="p-2">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cart.map((item, idx) => (
                                    <tr key={idx} className="border-t">
                                        <td className="p-2">{item.name}</td>
                                        <td className="p-2">{item.quantity}</td>
                                        <td className="p-2">₹{item.costPrice}</td>
                                        <td className="p-2">₹{item.total}</td>
                                        <td className="p-2 text-red-500 cursor-pointer" onClick={() => removeItem(idx)}>Remove</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="flex justify-between items-center mt-4">
                            <span className="text-xl font-bold">Total: ₹{cart.reduce((sum, i) => sum + i.total, 0)}</span>
                            <button
                                onClick={handleCreatePurchase}
                                className="bg-green-600 text-white px-6 py-2 rounded font-bold hover:bg-green-700"
                            >
                                Submit Purchase Order
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* List */}
            <h2 className="text-lg font-bold mb-4">Purchase History</h2>
            <div className="bg-white rounded shadow overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-100 border-b">
                            <th className="p-4">ID</th>
                            <th className="p-4">Supplier</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Items</th>
                            <th className="p-4">Total</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {purchases.map(p => (
                            <tr key={p.id} className="border-b hover:bg-gray-50">
                                <td className="p-4">#{p.id}</td>
                                <td className="p-4">{p.Supplier?.name || 'N/A'}</td>
                                <td className="p-4">{new Date(p.createdAt).toLocaleDateString()}</td>
                                <td className="p-4 text-sm text-gray-500">
                                    {p.PurchaseItems?.length} items
                                </td>
                                <td className="p-4 font-bold">₹{p.totalAmount}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${p.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {p.status}
                                    </span>
                                </td>
                                <td className="p-4">
                                    {p.status !== 'completed' && (
                                        <button
                                            onClick={() => updateStatus(p.id, 'completed')}
                                            className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition"
                                        >
                                            Receive Stock
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PurchaseManager;
