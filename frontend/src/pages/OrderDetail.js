import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApi, useAuthStore } from '../store/authStore';
import { Package, DollarSign, Truck, User, Calendar, CheckCircle, Clock, MapPin, FileText } from 'lucide-react';

export default function OrderDetail() {
  const { id } = useParams();
  const { apiCall } = useApi();
  const { user } = useAuthStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadOrder(); }, [id]);

  const loadOrder = async () => {
    try {
      const data = await apiCall(`/orders/${id}`);
      setOrder(data);
    } catch (error) {
      console.error('Failed to load order:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800', completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" /></div>;
  if (!order) return <div className="text-center py-16">Order not found</div>;

  const isSeller = user?.id === order.seller_id;
  const total = order.agreed_price * order.quantity;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Order #{order.id}</h1>
        <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
          {order.status}
        </span>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">Created:</span>
            <span className="font-medium">{new Date(order.created_at).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">{isSeller ? 'Buyer:' : 'Seller:'}</span>
            <span className="font-medium">{isSeller ? order.buyer_email : (order.seller_company || order.seller_email)}</span>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5" /> Product Details
          </h3>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="font-medium text-gray-900">{order.product_title}</p>
            <div className="flex gap-4 mt-2 text-sm text-gray-600">
              <span className="flex items-center"><DollarSign className="w-4 h-4 mr-1" />${order.agreed_price}/unit</span>
              <span className="flex items-center"><Package className="w-4 h-4 mr-1" />{order.quantity} units</span>
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Shipping</span>
              <span>TBD</span>
            </div>
            <div className="flex justify-between font-semibold text-lg pt-2 border-t">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Truck className="w-5 h-5" /> Shipping Information
          </h3>
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
            {order.shipping_address ? (
              <p className="whitespace-pre-wrap">{order.shipping_address}</p>
            ) : (
              <p>Shipping details will be updated once the order is confirmed.</p>
            )}
          </div>
        </div>

        {order.notes && (
          <div className="border-t pt-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" /> Notes
            </h3>
            <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-4">{order.notes}</p>
          </div>
        )}

        {isSeller && order.status === 'pending' && (
          <div className="flex gap-4 pt-4 border-t">
            <button className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700">
              Confirm Order
            </button>
            <button className="flex-1 border border-gray-300 py-3 rounded-lg font-medium hover:bg-gray-50">
              Cancel Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
