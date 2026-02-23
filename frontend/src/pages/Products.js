import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../store/authStore';
import { Package, Search, Filter, Grid, List, MapPin, DollarSign, Box } from 'lucide-react';

export default function Products() {
  const { apiCall } = useApi();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState({
    search: '', category: '', condition: '', min_price: '', max_price: '', location: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const categories = ['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Toys', 'Automotive', 'Industrial'];
  const conditions = [
    { value: 'new', label: 'New' },
    { value: 'like_new', label: 'Like New' },
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' },
    { value: 'salvage', label: 'Salvage' }
  ];

  useEffect(() => { loadProducts(); }, [filters, pagination.page]);

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => { if (value) queryParams.append(key, value); });
      queryParams.append('page', pagination.page);
      queryParams.append('limit', 20);

      const data = await apiCall(`/products?${queryParams.toString()}`);
      setProducts(data.products || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPagination({ ...pagination, page: 1 });
  };

  const clearFilters = () => {
    setFilters({ search: '', category: '', condition: '', min_price: '', max_price: '', location: '' });
    setPagination({ ...pagination, page: 1 });
  };

  const getConditionColor = (condition) => {
    const colors = {
      new: 'bg-green-100 text-green-800', like_new: 'bg-emerald-100 text-emerald-800',
      good: 'bg-blue-100 text-blue-800', fair: 'bg-yellow-100 text-yellow-800', salvage: 'bg-gray-100 text-gray-800'
    };
    return colors[condition] || 'bg-gray-100 text-gray-800';
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Browse Inventory</h1>
          <p className="text-gray-600 mt-1">Find wholesale products from verified sellers</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            {viewMode === 'grid' ? <List className="w-5 h-5" /> : <Grid className="w-5 h-5" />}
          </button>
          <button onClick={() => setShowFilters(!showFilters)} className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Filter className="w-4 h-4 mr-2" /> Filters
            {hasActiveFilters && <span className="ml-2 px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded-full">Active</span>}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" placeholder="Search products..." value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <select value={filters.category} onChange={(e) => handleFilterChange('category', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="">All Categories</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          <select value={filters.condition} onChange={(e) => handleFilterChange('condition', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="">All Conditions</option>
            {conditions.map(cond => <option key={cond.value} value={cond.value}>{cond.label}</option>)}
          </select>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Price</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="number" placeholder="0" value={filters.min_price}
                  onChange={(e) => handleFilterChange('min_price', e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Price</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="number" placeholder="No limit" value={filters.max_price}
                  onChange={(e) => handleFilterChange('max_price', e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="City or state" value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
          </div>
        )}

        {hasActiveFilters && (
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-gray-600">{pagination.total} results found</span>
            <button onClick={clearFilters} className="text-sm text-primary-600 hover:text-primary-700">Clear all filters</button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      ) : products.length > 0 ? (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <Link key={product.id} to={`/products/${product.id}`}
                  className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:border-primary-200 transition-all group">
                  <div className="h-48 bg-gray-100 relative overflow-hidden">
                    {product.images?.length > 0 ? (
                      <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400"><Package className="w-12 h-12" /></div>
                    )}
                    <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium ${getConditionColor(product.condition)}`}>
                      {product.condition.replace('_', ' ')}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-xs text-gray-500 mb-1">{product.category}</div>
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{product.title}</h3>
                    <div className="flex items-center justify-between">
                      <div><span className="text-xl font-bold text-primary-600">${product.price_per_unit}</span><span className="text-gray-500 text-sm">/unit</span></div>
                      <div className="text-sm text-gray-600 flex items-center"><Box className="w-4 h-4 mr-1" />{product.quantity}</div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-500 flex items-center"><MapPin className="w-3 h-3 mr-1" />{product.location || 'Location N/A'}</div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {products.map((product) => (
                <Link key={product.id} to={`/products/${product.id}`}
                  className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-200 transition-all flex gap-4">
                  <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {product.images?.length > 0 ? <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-gray-400"><Package className="w-8 h-8" /></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">{product.category}</div>
                        <h3 className="font-semibold text-gray-900">{product.title}</h3>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{product.description}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getConditionColor(product.condition)}`}>{product.condition.replace('_', ' ')}</span>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" />{product.location || 'N/A'}</span>
                        <span className="flex items-center"><Box className="w-4 h-4 mr-1" />{product.quantity} units</span>
                      </div>
                      <div className="text-right"><span className="text-2xl font-bold text-primary-600">${product.price_per_unit}</span><span className="text-gray-500 text-sm">/unit</span></div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })} disabled={pagination.page === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50">Previous</button>
              <span className="px-4 py-2 text-gray-600">Page {pagination.page} of {pagination.pages}</span>
              <button onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })} disabled={pagination.page === pagination.pages}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50">Next</button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-600 mb-4">{hasActiveFilters ? 'Try adjusting your filters' : 'No products are currently available'}</p>
          {hasActiveFilters && <button onClick={clearFilters} className="text-primary-600 hover:text-primary-700 font-medium">Clear all filters</button>}
        </div>
      )}
    </div>
  );
}
