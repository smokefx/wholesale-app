import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../store/authStore';
import { Package, Plus, Upload, Edit, Trash, Eye } from 'lucide-react';

export default function SellerProducts() {
  const { apiCall } = useApi();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadProducts(); }, []);

  const loadProducts = async () => {
    try {
      const data = await apiCall('/products/my');
      setProducts(data);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await apiCall(`/products/${id}`, { method: 'DELETE' });
      setProducts(products.filter(p => p.id !== id));
    } catch (error) {
      alert('Failed to delete product');
    }
  };

  const getStatusColor = (status) => {
    const colors = { active: 'bg-green-100 text-green-800', sold: 'bg-gray-100 text-gray-800', reserved: 'bg-yellow-100 text-yellow-800' };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Inventory</h1>
          <p className="text-gray-600 mt-1">Manage your product listings</p>
        </div>
        <div className="flex gap-3">
          <Link to="/seller/upload" className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Upload className="w-4 h-4 mr-2" /> Bulk Upload
          </Link>
          <Link to="/seller/products/new" className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            <Plus className="w-4 h-4 mr-2" /> Add Product
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      ) : products.length > 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        {product.images?.length > 0 ? <img src={product.images[0]} alt="" className="w-full h-full object-cover rounded-lg" />
                          : <Package className="w-5 h-5 text-gray-400" />}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{product.title}</p>
                        <p className="text-xs text-gray-500">{product.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-900">${product.price_per_unit}/unit</td>
                  <td className="px-6 py-4 text-gray-600">{product.quantity}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(product.status)}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link to={`/products/${product.id}`} className="p-2 text-gray-600 hover:text-gray-900"><Eye className="w-4 h-4" /></Link>
                      <Link to={`/seller/products/${product.id}/edit`} className="p-2 text-blue-600 hover:text-blue-700"><Edit className="w-4 h-4" /></Link>
                      <button onClick={() => handleDelete(product.id)} className="p-2 text-red-600 hover:text-red-700"><Trash className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No products yet</h3>
          <p className="text-gray-600 mb-4">Start listing your inventory to attract buyers</p>
          <Link to="/seller/products/new" className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700">
            Add Your First Product
          </Link>
        </div>
      )}
    </div>
  );
}
