import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore, useApi } from '../store/authStore';
import { 
  Package, ShoppingCart, DollarSign, TrendingUp, 
  Clock, CheckCircle, AlertCircle, ArrowRight,
  Store, ShoppingBag
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { apiCall } = useApi();
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Load order stats
      const statsData = await apiCall('/orders/stats/overview');
      setStats(statsData.stats);

      // Load recent activity (offers or orders depending on role)
      if (user?.role === 'seller') {
        const offersData = await apiCall('/offers/seller/received?limit=5');
        const ordersData = await apiCall('/orders/seller/my-orders?limit=5');
        setRecentActivity([
          ...(offersData.offers || []).map(o => ({ ...o, type: 'offer' })),
          ...(ordersData.orders || []).map(o => ({ ...o, type: 'order' }))
        ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5));
      } else {
        const offersData = await apiCall('/offers/buyer/my-offers?limit=5');
        const ordersData = await apiCall('/orders/buyer/my-orders?limit=5');
        setRecentActivity([
          ...(offersData.offers || []).map(o => ({ ...o, type: 'offer' })),
          ...(ordersData.orders || []).map(o => ({ ...o, type: 'order' }))
        ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5));
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
      case 'pending_payment':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'accepted':
      case 'paid':
      case 'processing':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'shipped':
        return <Package className="w-5 h-5 text-blue-500" />;
      case 'delivered':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected':
      case 'cancelled':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      countered: 'bg-blue-100 text-blue-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      withdrawn: 'bg-gray-100 text-gray-800',
      pending_payment: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user?.company_name || user?.first_name || user?.email}
            </h1>
            <p className="mt-2 text-gray-600">
              {user?.role === 'seller' 
                ? 'Manage your inventory and offers from your seller dashboard.'
                : 'Find great wholesale deals and manage your orders.'}
            </p>
          </div>
          <div className="hidden md:block">
            {user?.role === 'seller' ? (
              <Link
                to="/seller/products/new"
                className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700"
              >
                <Package className="w-5 h-5 mr-2" />
                Add Product
              </Link>
            ) : (
              <Link
                to="/products"
                className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700"
              >
                <ShoppingBag className="w-5 h-5 mr-2" />
                Browse Products
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Orders</p>
                <p className="text-3xl font-bold text-gray-900">{stats.active_orders || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Shipped</p>
                <p className="text-3xl font-bold text-gray-900">{stats.shipped_orders || 0}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Completed</p>
                <p className="text-3xl font-bold text-gray-900">{stats.completed_orders || 0}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">
                  {user?.role === 'seller' ? 'Total Revenue' : 'Total Spent'}
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  ${(stats.total_revenue || stats.total_spent || 0).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {user?.role === 'seller' ? (
          <>
            <Link
              to="/seller/products"
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                    <Store className="w-5 h-5 text-primary-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">My Products</h3>
                  <p className="text-sm text-gray-600">Manage your inventory listings</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600" />
              </div>
            </Link>

            <Link
              to="/seller/offers"
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                    <TrendingUp className="w-5 h-5 text-yellow-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Received Offers</h3>
                  <p className="text-sm text-gray-600">Review and respond to offers</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600" />
              </div>
            </Link>

            <Link
              to="/seller/orders"
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                    <ShoppingCart className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Orders</h3>
                  <p className="text-sm text-gray-600">Track and manage orders</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600" />
              </div>
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/products"
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                    <Package className="w-5 h-5 text-primary-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Browse Products</h3>
                  <p className="text-sm text-gray-600">Find wholesale inventory</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600" />
              </div>
            </Link>

            <Link
              to="/buyer/offers"
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                    <TrendingUp className="w-5 h-5 text-yellow-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">My Offers</h3>
                  <p className="text-sm text-gray-600">Track your submitted offers</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600" />
              </div>
            </Link>

            <Link
              to="/buyer/orders"
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                    <ShoppingBag className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">My Orders</h3>
                  <p className="text-sm text-gray-600">View your order history</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600" />
              </div>
            </Link>
          </>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
        </div>
        
        {recentActivity.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {recentActivity.map((item) => (
              <div key={item.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(item.status)}
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {item.type === 'offer' ? 'Offer' : 'Order'} #{item.id.slice(0, 8)}
                      </p>
                      <p className="text-sm text-gray-600">
                        {item.product_title || 'Product'} - {item.quantity} units
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                    <Link
                      to={item.type === 'offer' 
                        ? (user?.role === 'seller' ? '/seller/offers' : '/buyer/offers')
                        : `/orders/${item.id}`
                      }
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-12 text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No recent activity</p>
            <p className="text-sm text-gray-500 mt-1">
              {user?.role === 'seller' 
                ? 'Start by adding products to your inventory'
                : 'Browse products and make your first offer'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
