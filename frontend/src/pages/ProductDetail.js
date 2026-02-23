import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApi, useAuthStore } from '../store/authStore';
import { Package, MapPin, DollarSign, Box, ArrowLeft, MessageSquare, Calendar } from 'lucide-react';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { apiCall } = useApi();
  const { user, token } = useAuthStore();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerQty, setOfferQty] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => { loadProduct(); }, [id]);

  const loadProduct = async () => {
    try {
      const data = await apiCall(`/products/${id}`);
      setProduct(data);
      setOfferPrice(data.price_per_unit);
      setOfferQty(1);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitOffer = async (e) => {
    e.preventDefault();
    if (!token) { navigate('/login'); return; }
    setSubmitting(true);
    try {
      await apiCall('/offers', {
        method: 'POST',
        body: JSON.stringify({
          product_id: parseInt(id),
          offered_price: parseFloat(offerPrice),
          quantity: parseInt(offerQty),
          message: offerMessage
        })
      });
      setSuccessMsg('Offer submitted successfully!');
      setOfferMessage('');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (error) {
      alert('Failed to submit offer: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getConditionColor = (condition) => {
    const colors = {
      new: 'bg-green-100 text-green-800', like_new: 'bg-emerald-100 text-emerald-800',
      good: 'bg-blue-100 text-blue-800', fair: 'bg-yellow-100 text-yellow-800', salvage: 'bg-gray-100 text-gray-800'
    };
    return colors[condition] || 'bg-gray-100 text-gray-800';
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" /></div>;
  if (!product) return <div className="text-center py-16">Product not found</div>;

  const isOwnProduct = user?.id === product.seller_id;
  const isBuyer = user?.role === 'buyer';

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-600 hover:text-gray-900">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="bg-gray-100 rounded-xl overflow-hidden aspect-square">
            {product.images?.length > 0 ? (
              <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400"><Package className="w-24 h-24" /></div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1).map((img, idx) => (
                <div key={idx} className="bg-gray-100 rounded-lg aspect-square overflow-hidden">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm text-gray-500">{product.category}</span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getConditionColor(product.condition)}`}>
                {product.condition.replace('_', ' ')}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{product.title}</h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
              <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" />{product.location || 'N/A'}</span>
              <span className="flex items-center"><Calendar className="w-4 h-4 mr-1" />{new Date(product.created_at).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-6">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-primary-600">${product.price_per_unit}</span>
              <span className="text-gray-500">per unit</span>
            </div>
            <div className="mt-4 flex items-center gap-4 text-sm">
              <span className="flex items-center text-gray-600"><Box className="w-4 h-4 mr-1" />{product.quantity} units available</span>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600 whitespace-pre-wrap">{product.description}</p>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-gray-900 mb-2">Seller</h3>
            <p className="text-gray-600">{product.seller?.company_name || product.seller?.email}</p>
          </div>

          {isBuyer && !isOwnProduct && (
            <div className="border-t pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Make an Offer</h3>
              {successMsg && <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg">{successMsg}</div>}
              <form onSubmit={handleSubmitOffer} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Offer Price (per unit)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input type="number" step="0.01" min="0.01" required value={offerPrice}
                        onChange={(e) => setOfferPrice(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                    <div className="relative">
                      <Box className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input type="number" min="1" max={product.quantity} required value={offerQty}
                        onChange={(e) => setOfferQty(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message (optional)</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <textarea value={offerMessage} onChange={(e) => setOfferMessage(e.target.value)}
                      placeholder="Add any details about your offer..."
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" rows="3" />
                  </div>
                </div>
                <button type="submit" disabled={submitting}
                  className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Submit Offer'}
                </button>
              </form>
            </div>
          )}

          {!token && (
            <div className="border-t pt-6 text-center">
              <p className="text-gray-600 mb-4">Sign in to make an offer</p>
              <button onClick={() => navigate('/login')} className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700">
                Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
