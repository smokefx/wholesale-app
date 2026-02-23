import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Package, Search, User, Menu, X, LogOut, Store, ShoppingBag } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <Package className="h-8 w-8 text-primary-600" />
                <span className="text-xl font-bold text-gray-900">WholesaleHub</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/products" className="text-gray-600 hover:text-gray-900 flex items-center space-x-1">
                <Search className="h-4 w-4" />
                <span>Browse</span>
              </Link>

              {user ? (
                <>
                  <Link to="/dashboard" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
                  
                  {user.role === 'seller' && (
                    <div className="relative group">
                      <button className="text-gray-600 hover:text-gray-900 flex items-center space-x-1">
                        <Store className="h-4 w-4" />
                        <span>Seller</span>
                      </button>
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 hidden group-hover:block z-50">
                        <Link to="/seller/products" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">My Products</Link>
                        <Link to="/seller/products/new" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Add Product</Link>
                        <Link to="/seller/upload" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Bulk Upload</Link>
                        <Link to="/seller/offers" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Offers</Link>
                        <Link to="/seller/orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Orders</Link>
                      </div>
                    </div>
                  )}

                  {user.role === 'buyer' && (
                    <div className="relative group">
                      <button className="text-gray-600 hover:text-gray-900 flex items-center space-x-1">
                        <ShoppingBag className="h-4 w-4" />
                        <span>Buyer</span>
                      </button>
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 hidden group-hover:block z-50">
                        <Link to="/buyer/offers" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">My Offers</Link>
                        <Link to="/buyer/orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">My Orders</Link>
                      </div>
                    </div>
                  )}

                  <div className="relative group">
                    <button className="flex items-center space-x-1 text-gray-600 hover:text-gray-900">
                      <User className="h-5 w-5" />
                      <span className="text-sm">{user.company_name || user.email}</span>
                    </button>
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 hidden group-hover:block z-50">
                      <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Profile</Link>
                      <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100">
                        <span className="flex items-center space-x-1">
                          <LogOut className="h-4 w-4" />
                          <span>Logout</span>
                        </span>
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login" className="text-gray-600 hover:text-gray-900">Login</Link>
                  <Link to="/register" className="btn-primary">Register</Link>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-600 hover:text-gray-900">
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link to="/products" className="block px-3 py-2 text-gray-600 hover:text-gray-900">Browse Products</Link>
              {user ? (
                <>
                  <Link to="/dashboard" className="block px-3 py-2 text-gray-600 hover:text-gray-900">Dashboard</Link>
                  {user.role === 'seller' && (
                    <>
                      <Link to="/seller/products" className="block px-3 py-2 text-gray-600 hover:text-gray-900">My Products</Link>
                      <Link to="/seller/offers" className="block px-3 py-2 text-gray-600 hover:text-gray-900">Offers</Link>
                      <Link to="/seller/orders" className="block px-3 py-2 text-gray-600 hover:text-gray-900">Orders</Link>
                    </>
                  )}
                  {user.role === 'buyer' && (
                    <>
                      <Link to="/buyer/offers" className="block px-3 py-2 text-gray-600 hover:text-gray-900">My Offers</Link>
                      <Link to="/buyer/orders" className="block px-3 py-2 text-gray-600 hover:text-gray-900">My Orders</Link>
                    </>
                  )}
                  <Link to="/profile" className="block px-3 py-2 text-gray-600 hover:text-gray-900">Profile</Link>
                  <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-red-600">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block px-3 py-2 text-gray-600 hover:text-gray-900">Login</Link>
                  <Link to="/register" className="block px-3 py-2 text-gray-600 hover:text-gray-900">Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-500 text-sm">
            © 2024 WholesaleHub. B2B Inventory Liquidation Platform.
          </p>
        </div>
      </footer>
    </div>
  );
}