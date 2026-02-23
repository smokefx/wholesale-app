import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../../store/authStore';
import { MessageSquare, DollarSign, Package, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function BuyerOffers() {
  const { apiCall } = useApi();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadOffers(); }, []);

  const loadOffers = async () => {
    try {
      const data = await apiCall('/offers/my');
      setOffers(data);
    } catch (error) {
      console.error('Failed to load offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'accepted': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-600" />;
      case 'pending': return <Clock className="w-5 h-5 text-yellow-600" />;
      default: return <Clock className="w-5 h-5 text-gray-600" />;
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
        <h1 className="text-3xl font-bold text-gray-900">My Offers</h1>
        <p className="text-gray-600 mt-1">Track offers you've made on products</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      ) : offers.length > 0 ? (
        <div className="space-y-4">
          {offers.map((offer) => (
            <div key={offer.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-start gap-4">
                {getStatusIcon(offer.status)}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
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
                      Offered: ${offer.offered_price}/unit
                    </span>
                    <span className="flex items-center"><Package className="w-4 h-4 mr-1" />{offer.quantity} units</span>
                    <span className="flex items-center">
                      Total: ${(offer.offered_price * offer.quantity).toFixed(2)}
                    </span>
                  </div>
                  {offer.message && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5" />
                      <p className="text-sm text-gray-700">{offer.message}</p>
                    </div>
                  )}
                  {offer.status === 'accepted' && (
                    <div className="mt-4">
                      <Link to={`/orders/${offer.order_id}`} className="text-primary-600 hover:text-primary-700 font-medium">
                        View Order →
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No offers yet</h3>
          <p className="text-gray-600 mb-4">Browse products and make offers to start negotiating</p>
          <Link to="/products" className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700">
            Browse Products
          </Link>
        </div>
      )}
    </div>
  );
}
