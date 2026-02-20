import React from 'react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Cart = () => {
    const { cart, removeFromCart, updateQuantity, clearCart, total } = useCart();

    const handleCheckout = async () => {
        try {
            // Implement Default Checkout using API
            // This effectively creates a Sale
            const saleData = {
                customerId: 1, // Default customer for now (Guest)
                totalAmount: total,
                items: cart.map(item => ({
                    productId: item.id,
                    quantity: item.quantity,
                    salePrice: item.sellingPrice
                }))
            };

            const res = await axios.post('http://localhost:5000/api/sales', saleData);
            clearCart();
            window.location.href = `/order-success?orderId=${res.data.id}`;
        } catch (error) {
            console.error("Checkout failed", error);
            alert('Checkout failed: ' + (error.response?.data?.error || error.message));
        }
    };

    if (cart.length === 0) {
        return (
            <div className="text-center py-10">
                <h2 className="text-2xl font-bold mb-4">Your Cart is Empty</h2>
                <Link to="/" className="text-indigo-600 hover:underline">Continue Shopping</Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-6">
            <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>
            <div className="space-y-4">
                {cart.map(item => (
                    <div key={item.id} className="flex justify-between items-center border-b pb-4">
                        <div>
                            <h3 className="text-lg font-semibold">{item.name}</h3>
                            <p className="text-gray-600">₹{item.sellingPrice}</p>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center border rounded">
                                <button
                                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200"
                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                >-</button>
                                <span className="px-3">{item.quantity}</span>
                                <button
                                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200"
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                >+</button>
                            </div>
                            <button
                                onClick={() => removeFromCart(item.id)}
                                className="text-red-500 hover:text-red-700"
                            >Remove</button>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-8 flex justify-between items-center">
                <h2 className="text-xl font-bold">Total: ₹{total.toFixed(2)}</h2>
                <button
                    onClick={handleCheckout}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg text-lg hover:bg-green-700 font-semibold"
                >
                    Checkout
                </button>
            </div>
        </div>
    );
};

export default Cart;
