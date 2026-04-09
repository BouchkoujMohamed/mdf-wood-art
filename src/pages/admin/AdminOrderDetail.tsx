import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Package, 
  Truck, 
  MapPin, 
  Phone, 
  User, 
  Calendar,
  MessageCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { supabase } from '../../services/supabase';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  async function fetchOrder() {
    if (!id) return;
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          products (*)
        )
      `)
      .eq('id', id)
      .single();

    if (!error && data) setOrder(data);
    setLoading(false);
  }

  async function handleStatusUpdate(newStatus: string) {
    setUpdating(true);
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', id);

    if (!error) {
      setOrder({ ...order, status: newStatus });
      alert(`Order status updated to ${newStatus}`);
    }
    setUpdating(false);
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-wood-600" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20 space-y-4">
        <h1 className="text-2xl font-serif text-wood-950">Order not found</h1>
        <Link to="/admin/orders" className="text-wood-600 hover:underline">Back to orders</Link>
      </div>
    );
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'delivered': return 'text-green-600 bg-green-50 border-green-100';
      case 'cancelled': return 'text-red-600 bg-red-50 border-red-100';
      case 'processing': return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'shipped': return 'text-purple-600 bg-purple-50 border-purple-100';
      default: return 'text-amber-600 bg-amber-50 border-amber-100';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-4">
          <Link 
            to="/admin/orders"
            className="p-3 bg-white border border-stone-200 rounded-2xl text-stone-400 hover:text-wood-950 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-serif text-wood-950">Order #{order.id.slice(0, 8).toUpperCase()}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusStyle(order.status)}`}>
                {order.status}
              </span>
              <span className="text-xs text-stone-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(order.created_at).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select 
            value={order.status}
            onChange={(e) => handleStatusUpdate(e.target.value)}
            disabled={updating}
            className="px-4 py-3 bg-white border border-stone-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-wood-500 transition-all disabled:opacity-50"
          >
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <a 
            href={`https://wa.me/${(order.shipping_address?.phone || '').replace(/\D/g, '')}`}
            target="_blank"
            rel="noreferrer"
            className="bg-green-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-green-600 transition-all shadow-lg shadow-green-100"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Order Items */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-stone-100 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-stone-50">
              <h2 className="text-xl font-serif text-wood-950">Order Items</h2>
            </div>
            <div className="divide-y divide-stone-50">
              {order.order_items.map((item: any) => (
                <div key={item.id} className="p-8 flex items-center gap-6 group">
                  <div className="w-20 h-20 bg-stone-50 rounded-2xl overflow-hidden border border-stone-100 flex-shrink-0">
                    <img 
                      src={item.products.image_url} 
                      alt="" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-grow">
                    <h3 className="font-bold text-stone-900">
                      {item.products.name[i18n.language.split('-')[0] as keyof typeof item.products.name]}
                    </h3>
                    <p className="text-xs text-stone-400 mt-1">Unit Price: ${item.price_at_time}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-stone-900">${(item.price_at_time * item.quantity).toFixed(2)}</p>
                    <p className="text-xs text-stone-400">Qty: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-8 bg-stone-50/50 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Subtotal</span>
                <span className="text-stone-900 font-medium">${order.total_amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="pt-4 border-t border-stone-100 flex justify-between items-center">
                <span className="text-lg font-serif text-wood-950">Total Amount</span>
                <span className="text-2xl font-serif text-wood-950">${order.total_amount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Customer Info */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-stone-100 shadow-sm space-y-8">
            <h2 className="text-xl font-serif text-wood-950 border-b border-stone-50 pb-4">Customer Details</h2>
            
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-wood-50 rounded-xl flex items-center justify-center text-wood-600 flex-shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-wood-400">Name</p>
                  <p className="text-sm font-bold text-wood-950">{order.shipping_address?.full_name || 'Guest'}</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 bg-wood-50 rounded-xl flex items-center justify-center text-wood-600 flex-shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-wood-400">Phone</p>
                  <p className="text-sm font-bold text-wood-950">{order.shipping_address?.phone || 'No Phone'}</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 bg-wood-50 rounded-xl flex items-center justify-center text-wood-600 flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-wood-400">Shipping Address</p>
                  <p className="text-sm font-bold text-wood-950 leading-relaxed">
                    {order.shipping_address?.address || 'No Address'}<br />
                    {order.shipping_address?.city || ''}, {order.shipping_address?.postal_code || ''}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-stone-100 shadow-sm space-y-8">
            <h2 className="text-xl font-serif text-wood-950 border-b border-stone-50 pb-4">Order Timeline</h2>
            <div className="space-y-6">
              <div className="flex gap-4 relative">
                <div className="absolute left-5 top-10 bottom-0 w-px bg-stone-100" />
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600 flex-shrink-0 z-10">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="pt-1">
                  <p className="text-sm font-bold text-wood-950">Order Placed</p>
                  <p className="text-[10px] text-stone-400 uppercase tracking-widest mt-1">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex gap-4 relative">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 z-10 ${order.status !== 'pending' ? 'bg-blue-50 text-blue-600' : 'bg-stone-50 text-stone-300'}`}>
                  <Clock className="w-5 h-5" />
                </div>
                <div className="pt-1">
                  <p className={`text-sm font-bold ${order.status !== 'pending' ? 'text-wood-950' : 'text-stone-300'}`}>Processing</p>
                  {order.status !== 'pending' && (
                    <p className="text-[10px] text-stone-400 uppercase tracking-widest mt-1">Updated by System</p>
                  )}
                </div>
              </div>

              <div className="flex gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 z-10 ${order.status === 'delivered' ? 'bg-green-50 text-green-600' : 'bg-stone-50 text-stone-300'}`}>
                  <Truck className="w-5 h-5" />
                </div>
                <div className="pt-1">
                  <p className={`text-sm font-bold ${order.status === 'delivered' ? 'text-wood-950' : 'text-stone-300'}`}>Delivered</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
