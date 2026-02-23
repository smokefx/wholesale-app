import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore, useApi } from '../store/authStore';
import { Package, TrendingUp, Users, Search, ArrowRight, Star, Shield, Truck } from 'lucide-react';

export default function Home() {
  const { user } = useAuthStore();
  const { apiCall } = useApi();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ products: 0, sellers: 0, buyers: 0 });

  useEffect(() => {
    loadFeaturedProducts();
    loadStats();
  }, []);

  const loadFeaturedProducts = async () => {
    try {
      const data = await apiCall('/products?limit=6');
      setFeaturedProducts(data.products || []);
    } catch (error) {
      console.error('Failed to load featured products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      // These would ideally come from a stats endpoint
      setStats({ products: 12500, sellers: 850, buyers: 3200 });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const categories = [
    { name: 'Electronics', icon: '📱', count: '2,400+' },
    { name: 'Fashion', icon: '👕', count: '3,200+' },
    { name: 'Home & Garden', icon: '🏠', count: '1,800+' },
    { name: 'Sports', icon: '⚽', count: '900+' },
    { name: 'Toys', icon: '🧸', count: '750+' },
    { name: 'Automotive', icon: '🚗', count: '600+' },
  ];

  const getConditionColor = (condition) => {
    const colors = {
      new: 'bg-green-100 text-green-800',
      like_new: 'bg-emerald-100 text-emerald-800',
      good: 'bg-blue-100 text-blue-800',
      fair: 'bg-yellow-100 text-yellow-800',
      salvage: 'bg-gray-100 text-gray-800'
    };
    return colors[condition] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Liquidate Inventory.<br />
              <span className="text-primary-200">Find Great Deals.</span>
            </h1>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              The leading B2B platform connecting sellers with excess inventory to buyers looking for wholesale opportunities.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/products"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-primary-600 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
              >
                <Search className="w-5 h-5 mr-2" />
                Browse Inventory
              </Link>
              {!user && (
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-8 py-4 bg-primary-700 text-white font-semibold rounded-xl hover:bg-primary-600 transition-colors border border-primary-500"
                >
                  <Package className="w-5 h-5 mr-2" />
                  Start Selling
                </Link>
              )}
              {user?.role === 'seller' && (
                <Link
                  to="/seller/products/new"
                  className="inline-flex items-center justify-center px-8 py-4 bg-primary-700 text-white font-semibold rounded-xl hover:bg-primary-600 transition-colors border border-primary-500"
                >
                  <Package className="w-5 h-5 mr-2" />
                  Add Product
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
          <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package className="w-7 h-7 text-primary-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-2">{stats.products.toLocaleString()}</div>
          <div className="text-gray-600">Products Listed</div>
        </div>
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
          <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Users className="w-7 h-7 text-green-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-2">{stats.sellers.toLocaleString()}</div>
          <div className="text-gray-600">Active Sellers</div>
        </div>
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
          <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-7 h-7 text-purple-600" />
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-2">{stats.buyers.toLocaleString()}</div>
          <div className="text-gray-600">Registered Buyers</div>
        </div>
      </section>

      {/* Categories Section */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Browse by Category</h2>
          <Link to="/products" className="text-primary-600 hover:text-primary-700 flex items-center">
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={`/products?category=${encodeURIComponent(category.name)}`}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all text-center group"
            >
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{category.icon}</div>
              <div className="font-semibold text-gray-900 mb-1">{category.name}</div>
              <div className="text-sm text-gray-500">{category.count}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products Section */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Featured Inventory</h2>
          <Link to="/products" className="text-primary-600 hover:text-primary-700 flex items-center">
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 animate-pulse">
                <div className="h-48 bg-gray-200 rounded-lg mb-4" />
                <div className="h-4 bg-gray-200 rounded mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.id}`}
                className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:border-primary-200 transition-all group"
              >
                <div className="h-48 bg-gray-100 relative overflow-hidden">
                  {product.images && product.images.length > 0 ? (
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Package className="w-12 h-12" />
                    </div>
                  )}
                  <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium ${getConditionColor(product.condition)}`}>
                    {product.condition.replace('_', ' ')}
                  </div>
                </div>
                <div className="p-5">
                  <div className="text-sm text-gray-500 mb-1">{product.category}</div>
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{product.title}</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-primary-600">${product.price_per_unit}</span>
                      <span className="text-gray-500 text-sm">/unit</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {product.quantity} available
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100 text-sm text-gray-500">
                    {product.seller_company || product.seller_email}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products yet</h3>
            <p className="text-gray-600">Be the first to list inventory on WholesaleHub!</p>
          </div>
        )}
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 rounded-2xl p-8 md:p-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose WholesaleHub?</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            We provide the tools and marketplace to help businesses liquidate inventory quickly and buyers find great wholesale deals.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Shield className="w-8 h-8 text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Secure Transactions</h3>
            <p className="text-gray-600">Verified users and secure offer system protect both buyers and sellers.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
              <TrendingUp className="w-8 h-8 text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Bulk Upload</h3>
            <p className="text-gray-600">Sellers can upload thousands of products via CSV or Excel in minutes.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Truck className="w-8 h-8 text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Order Management</h3>
            <p className="text-gray-600">Complete order tracking from offer acceptance to delivery.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="text-center py-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Get Started?</h2>
          <p className="text-gray-600 mb-8 max-w-xl mx-auto">
            Join thousands of businesses buying and selling wholesale inventory on WholesaleHub.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register?role=buyer"
              className="inline-flex items-center justify-center px-8 py-4 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors"
            >
              <Star className="w-5 h-5 mr-2" />
              Register as Buyer
            </Link>
            <Link
              to="/register?role=seller"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-primary-600 font-semibold rounded-xl hover:bg-gray-50 transition-colors border-2 border-primary-600"
            >
              <Package className="w-5 h-5 mr-2" />
              Register as Seller
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
