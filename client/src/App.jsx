import React from 'react';
import ProtectedRoute from './components/ProtectedRoute';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Cart from './pages/Cart';
import OrderSuccess from './pages/OrderSuccess';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';

import AdminDashboard from './pages/admin/AdminDashboard';
import InventoryManager from './pages/admin/InventoryManager';
import Billing from './pages/admin/Billing';
import PurchaseManager from './pages/admin/PurchaseManager';
import SalesManager from './pages/admin/SalesManager';
import PaymentManager from './pages/admin/PaymentManager';
import CustomerManager from './pages/admin/CustomerManager';
import SupplierManager from './pages/admin/SupplierManager';
import ReportsManager from './pages/admin/ReportsManager';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={<Home />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/order-success" element={<OrderSuccess />} />

                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/inventory" element={<InventoryManager />} />
                  <Route path="/admin/billing" element={<Billing />} />
                  <Route path="/admin/purchases" element={<PurchaseManager />} />
                  <Route path="/admin/sales" element={<SalesManager />} />
                  <Route path="/admin/payments" element={<PaymentManager />} />
                  <Route path="/admin/customers" element={<CustomerManager />} />
                  <Route path="/admin/suppliers" element={<SupplierManager />} />
                  <Route path="/admin/reports" element={<ReportsManager />} />
                </Route>

              </Routes>
            </div>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
