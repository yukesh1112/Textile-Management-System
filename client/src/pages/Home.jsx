import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

const API = 'http://localhost:5000/api';

// Verified clothing-specific Unsplash photo IDs by textile category
const CATEGORY_IMAGES = {
    'Fabric': 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&h=400&fit=crop&auto=format&q=80',
    'Garment': 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&h=400&fit=crop&auto=format&q=80',
    'Towel': 'https://images.unsplash.com/photo-1583795128727-6ec3642408f8?w=600&h=400&fit=crop&auto=format&q=80',
    'Saree': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=400&fit=crop&auto=format&q=80',
    'Bedding': 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&h=400&fit=crop&auto=format&q=80',
    'Shirt': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=400&fit=crop&auto=format&q=80',
    'Denim': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&h=400&fit=crop&auto=format&q=80',
    'Silk': 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&h=400&fit=crop&auto=format&q=80',
    'Wool': 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&h=400&fit=crop&auto=format&q=80',
    'Linen': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=400&fit=crop&auto=format&q=80',
};

// Fallback: deterministic picsum with clothing seed
const getCategoryFallback = (categoryName, productId) => {
    if (categoryName && CATEGORY_IMAGES[categoryName]) return CATEGORY_IMAGES[categoryName];
    return `https://picsum.photos/seed/cloth${productId}/600/400`;
};

const Home = () => {
    const [products, setProducts] = useState([]);
    const { addToCart, cart } = useCart();
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [categories, setCategories] = useState([]);
    const [addedId, setAddedId] = useState(null);

    useEffect(() => {
        Promise.all([
            axios.get(`${API}/products`),
            axios.get(`${API}/categories`)
        ]).then(([prodRes, catRes]) => {
            setProducts(prodRes.data);
            setCategories(catRes.data);
            setLoading(false);
        }).catch(err => {
            console.error("Error fetching data", err);
            setLoading(false);
        });
    }, []);

    const handleAddToCart = (product) => {
        addToCart(product);
        setAddedId(product.id);
        setTimeout(() => setAddedId(null), 1500);
    };

    const filteredProducts = products.filter(p => {
        const matchSearch = !search ||
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            (p.description || '').toLowerCase().includes(search.toLowerCase());
        const matchCat = !filterCategory || String(p.categoryId) === filterCategory;
        return matchSearch && matchCat;
    });

    const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div>
            {/* Hero Banner */}
            <div className="relative bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-900 rounded-2xl overflow-hidden mb-10 p-10 text-white shadow-xl">
                <div className="relative z-10">
                    <p className="text-indigo-200 text-sm font-semibold uppercase tracking-widest mb-2">✨ Premium Textile Collection</p>
                    <h1 className="text-4xl md:text-5xl font-extrabold mb-3 leading-tight">
                        Find Your Perfect <br className="hidden md:block" />
                        <span className="text-yellow-300">Textile</span>
                    </h1>
                    <p className="text-indigo-200 text-lg mb-6 max-w-md">
                        Shop from our curated collection of fabrics, garments, and home textiles.
                    </p>
                    <div className="flex gap-3">
                        <Link to="/cart" className="bg-white text-indigo-700 font-bold px-6 py-3 rounded-full hover:bg-indigo-50 transition flex items-center gap-2 text-sm">
                            🛒 My Cart {cartCount > 0 && <span className="bg-indigo-700 text-white rounded-full px-2 text-xs">{cartCount}</span>}
                        </Link>
                        <a href="#products" className="border border-indigo-300 text-white font-medium px-6 py-3 rounded-full hover:bg-indigo-600 transition text-sm">
                            Browse Products ↓
                        </a>
                    </div>
                </div>
                {/* Decorative circles */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-1/2 w-40 h-40 bg-yellow-400 opacity-10 rounded-full translate-y-1/2"></div>
            </div>

            {/* Featured Categories */}
            {categories.length > 0 && (
                <div className="mb-8">
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                        <button
                            onClick={() => setFilterCategory('')}
                            className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition flex-shrink-0 ${!filterCategory ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}>
                            🏷️ All Products ({products.length})
                        </button>
                        {categories.map(c => (
                            <button
                                key={c.id}
                                onClick={() => setFilterCategory(String(c.id))}
                                className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition flex-shrink-0 ${filterCategory === String(c.id) ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}>
                                {c.name} ({products.filter(p => p.categoryId === c.id).length})
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Search */}
            <div className="mb-8 relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                <input
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 text-sm"
                    placeholder="Search products by name or description..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {/* Product Count */}
            <div id="products" className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-700">
                    {filterCategory
                        ? `${categories.find(c => String(c.id) === filterCategory)?.name || ''} Products`
                        : 'All Products'}
                    <span className="text-sm font-normal text-gray-400 ml-2">({filteredProducts.length} items)</span>
                </h2>
            </div>

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                    <p className="text-5xl mb-4">🔍</p>
                    <p className="text-lg">No products found matching your search.</p>
                    <button onClick={() => { setSearch(''); setFilterCategory(''); }} className="mt-4 text-indigo-600 hover:underline">Clear filters</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredProducts.map(product => (
                        <div key={product.id}
                            className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col border border-gray-100">
                            {/* Product Image */}
                            <div className="h-56 overflow-hidden relative group bg-gray-100">
                                <img
                                    src={product.imageUrl || getCategoryFallback(product.Category?.name, product.id)}
                                    alt={product.name}
                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = `https://picsum.photos/seed/${product.id + 100}/400/300`;
                                    }}
                                />
                                {product.stockQuantity <= 0 && (
                                    <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                                        <span className="text-white font-bold text-lg uppercase tracking-wider">Out of Stock</span>
                                    </div>
                                )}
                                {product.stockQuantity > 0 && product.stockQuantity < product.lowStockThreshold && (
                                    <div className="absolute top-2 left-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                        Only {product.stockQuantity} left!
                                    </div>
                                )}
                                <div className="absolute top-2 right-2">
                                    <span className="bg-white text-indigo-700 text-xs font-semibold px-2 py-1 rounded-full shadow">
                                        {product.Category?.name || 'Item'}
                                    </span>
                                </div>
                            </div>

                            {/* Product Info */}
                            <div className="p-5 flex-grow flex flex-col">
                                <h2 className="text-base font-bold text-gray-900 mb-1 line-clamp-1" title={product.name}>
                                    {product.name}
                                </h2>
                                {(product.color || product.size) && (
                                    <p className="text-xs text-gray-400 mb-1">
                                        {[product.color, product.size].filter(Boolean).join(' · ')}
                                    </p>
                                )}
                                <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-grow" title={product.description}>
                                    {product.description || 'Premium quality textile product.'}
                                </p>

                                <div className="flex justify-between items-center mt-auto pt-3 border-t border-gray-100">
                                    <div>
                                        <span className="text-xs text-gray-400">Price</span>
                                        <p className="text-xl font-bold text-indigo-700">₹{Number(product.sellingPrice).toFixed(2)}</p>
                                    </div>
                                    <button
                                        id={`add-to-cart-${product.id}`}
                                        onClick={() => handleAddToCart(product)}
                                        disabled={product.stockQuantity <= 0}
                                        className={`px-4 py-2 rounded-full font-semibold transition-all duration-300 text-sm
                                            ${product.stockQuantity > 0
                                                ? addedId === product.id
                                                    ? 'bg-green-500 text-white scale-95'
                                                    : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
                                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
                                        {product.stockQuantity > 0
                                            ? addedId === product.id ? '✓ Added!' : '🛒 Add'
                                            : 'No Stock'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Home;
