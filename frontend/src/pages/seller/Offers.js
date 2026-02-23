import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../../store/authStore';
import { MessageSquare, DollarSign, Check, X, RotateCcw, Package } from 'lucide-react';

export default function SellerOffers() {
  const { apiCall } = useApi();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadOffers(); }, []);

  const loadOffers = async () => {
    try {
      const data = await apiCall('/offers/incoming');
      setOffers(data);
    } catch (error) {
      console.error('Failed to load offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      await apiCall(`/offers/${id}/${action}`, { method: 'POST' });
      loadOffers();
    } catch (error) {
      alert('Failed to update offer');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800', accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800', countered: 'bg-blue-100 text-blue-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Incoming Offers</h1>
        <p className="text-gray-600 mt-1">Manage offers from buyers on your products</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      ) : offers.length > 0 ? (
        <div className="space-y-4">
          {offers.map((offer) => (
            <div key={offer.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(offer.status)}`}>
                      {offer.status}
                    </span>
                    <span className="text-sm text-gray-500">{new Date(offer.created_at).toLocaleDateString()}</span>
                  </div>
                  <Link to={`/products/${offer.product_id}`} className="font-semibold text-gray-900 hover:text-primary-600">
                    {offer.product_title}
                  </Link>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <span className="flex items-center"><DollarSign className="w-4 h-4 mr-1" />
                      ${offer.offered_price}/unit (asking: ${offer.asking_price})
                    </span>
                    <span className="flex items-center"><Package className="w-4 h-4 mr-1" />{offer.quantity} units</span>
                  </div>
                  {offer.message && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5" />
                      <p className="text-sm text-gray-700">{offer.message}</p>
                    </div>
                  )}
                  <p className="mt-2 text-sm text-gray-600">From: {offer.buyer_email}</p>
                </div>

                {offer.status === 'pending' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleAction(offer.id, 'accept')} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                      <Check className="w-4 h-4 mr-1" /> Accept
                    </button>
                    <button onClick={() => handleAction(offer.id, 'reject')} className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                      <X className="w-4 h-4 mr-1" /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No offers yet</h3>
          <p className="text-gray-600">When buyers make offers on your products, they'll appear here</p>
        </div>
      )}
    </div>
  );
}
