import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import SellerProducts from './pages/seller/Products';
import CreateProduct from './pages/seller/CreateProduct';
import EditProduct from './pages/seller/EditProduct';
import BulkUpload from './pages/seller/BulkUpload';
import SellerOffers from './pages/seller/Offers';
import BuyerOffers from './pages/buyer/Offers';
import SellerOrders from './pages/seller/Orders';
import BuyerOrders from './pages/buyer/Orders';
import OrderDetail from './pages/OrderDetail';
import Profile from './pages/Profile';

function App() {
  const { user, token } = useAuthStore();
  const isAuthenticated = !!token;
  const isSeller = user?.role === 'seller';
  const isBuyer = user?.role === 'buyer';

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetail />} />
        
        {/* Protected Routes */}
        <Route path="dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} />
        
        {/* Seller Routes */}
        <Route path="seller/products" element={isAuthenticated && isSeller ? <SellerProducts /> : <Navigate to="/login" />} />
        <Route path="seller/products/new" element={isAuthenticated && isSeller ? <CreateProduct /> : <Navigate to="/login" />} />
        <Route path="seller/products/:id/edit" element={isAuthenticated && isSeller ? <EditProduct /> : <Navigate to="/login" />} />
        <Route path="seller/upload" element={isAuthenticated && isSeller ? <BulkUpload /> : <Navigate to="/login" />} />
        <Route path="seller/offers" element={isAuthenticated && isSeller ? <SellerOffers /> : <Navigate to="/login" />} />
        <Route path="seller/orders" element={isAuthenticated && isSeller ? <SellerOrders /> : <Navigate to="/login" />} />
        
        {/* Buyer Routes */}
        <Route path="buyer/offers" element={isAuthenticated && isBuyer ? <BuyerOffers /> : <Navigate to="/login" />} />
        <Route path="buyer/orders" element={isAuthenticated && isBuyer ? <BuyerOrders /> : <Navigate to="/login" />} />
        
        {/* Shared Order Detail */}
        <Route path="orders/:id" element={isAuthenticated ? <OrderDetail /> : <Navigate to="/login" />} />
      </Route>
    </Routes>
  );
}

export default App;