import React, { useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/admin');
        } catch {
            setError('Invalid email or password. Please try again.');
        }
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 flex" style={{ top: 0, left: 0 }}>

            {/* ── Left Panel — Brand / Visual ─────────────────── */}
            <div
                className="hidden lg:flex flex-col justify-between w-1/2 relative overflow-hidden"
                style={{
                    background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4338ca 75%, #6d28d9 100%)'
                }}
            >
                {/* decorative circles */}
                <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-20"
                    style={{ background: 'radial-gradient(circle, #a5b4fc, transparent)' }} />
                <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-10"
                    style={{ background: 'radial-gradient(circle, #c4b5fd, transparent)' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full opacity-5"
                    style={{ background: 'white' }} />

                {/* Top brand */}
                <div className="relative z-10 p-10">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
                            <span className="text-white font-black text-sm tracking-tight">TMS</span>
                        </div>
                        <div>
                            <p className="text-white font-bold text-lg leading-none">Textile MS</p>
                            <p className="text-indigo-300 text-xs uppercase tracking-widest">Management System</p>
                        </div>
                    </div>
                </div>

                {/* Center content */}
                <div className="relative z-10 px-10">
                    <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
                        Manage Your<br />
                        <span className="text-indigo-300">Textile Business</span><br />
                        With Ease.
                    </h1>
                    <p className="text-indigo-200 text-base leading-relaxed max-w-sm">
                        Complete inventory, sales, purchase, payment and reporting — all in one powerful platform.
                    </p>

                    {/* Feature list */}
                    <div className="mt-8 space-y-3">
                        {[
                            'Real-time inventory & stock alerts',
                            'GST billing & invoice generation',
                            'Supplier & customer management',
                            'Excel reports & analytics',
                        ].map((f, i) => (
                            <div key={i} className="flex items-center gap-3">
                                <div className="h-5 w-5 rounded-full bg-indigo-400/30 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-3 h-3 text-indigo-200" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <span className="text-indigo-100 text-sm">{f}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom tagline */}
                <div className="relative z-10 p-10">
                    <div className="border-t border-indigo-500/30 pt-6">
                        <div className="flex gap-6">
                            {[['1000+', 'Products'], ['50+', 'Suppliers'], ['99%', 'Uptime']].map(([n, l]) => (
                                <div key={l}>
                                    <p className="text-white font-bold text-xl">{n}</p>
                                    <p className="text-indigo-300 text-xs">{l}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Right Panel — Login Form ─────────────────────── */}
            <div className="flex-1 flex flex-col justify-center items-center bg-gray-50 px-6 py-12 relative">

                {/* Mobile logo */}
                <div className="lg:hidden mb-8 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center">
                        <span className="text-white font-black text-sm">TMS</span>
                    </div>
                    <div>
                        <p className="font-bold text-gray-900 text-lg">Textile MS</p>
                        <p className="text-gray-400 text-xs uppercase tracking-widest">Management System</p>
                    </div>
                </div>

                <div className="w-full max-w-md">

                    {/* Header */}
                    <div className="mb-8">
                        <h2 className="text-3xl font-extrabold text-gray-900">Welcome back</h2>
                        <p className="text-gray-500 mt-1 text-sm">Sign in to access your admin dashboard</p>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-5 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Email Address
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <svg className="w-4.5 h-4.5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    placeholder="admin@textile.com"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <svg className="w-4.5 h-4.5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <input
                                    id="password"
                                    type={showPass ? 'text' : 'password'}
                                    required
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-12 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(!showPass)}
                                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600"
                                >
                                    {showPass ? (
                                        <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Demo hint */}
                        <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 text-xs text-indigo-600">
                            <span className="font-semibold">Demo credentials:</span> admin@textile.com / admin123
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-indigo-600 hover:bg-indigo-700
                                       text-white font-semibold rounded-xl transition-all duration-200
                                       focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                                       disabled:opacity-60 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Signing in…
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </>
                            )}
                        </button>
                    </form>

                    {/* Back to store */}
                    <p className="mt-6 text-center text-sm text-gray-500">
                        Not an admin?{' '}
                        <Link to="/" className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors">
                            Browse the Store →
                        </Link>
                    </p>
                </div>

                {/* Footer */}
                <p className="absolute bottom-6 text-xs text-gray-400">
                    © 2026 Textile Management System. All rights reserved.
                </p>
            </div>
        </div>
    );
};

export default Login;
