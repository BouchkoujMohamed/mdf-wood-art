import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '../services/supabase';
import { useAuth } from '../hooks/useAuth';
import { ShoppingBag, Package, Clock, CheckCircle2, ChevronRight, Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import SEO from '../components/common/SEO';

const STATUS_COLORS: Record<string, string> = {
  'pending': 'bg-amber-100 text-amber-700',
  'processing': 'bg-blue-100 text-blue-700',
  'shipped': 'bg-purple-100 text-purple-700',
  'delivered': 'bg-green-100 text-green-700',
  'cancelled': 'bg-red-100 text-red-700',
};

const STATUS_ICONS: Record<string, any> = {
  'pending': Clock,
  'processing': Package,
  'shipped': Clock,
  'delivered': CheckCircle2,
  'cancelled': AlertCircle,
};

export default function MyOrders() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const currentLang = i18n.language.split('-')[0] as 'en' | 'ar' | 'fr';

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  async function fetchOrders() {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-wood-600" />
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 px-6 max-w-5xl mx-auto min-h-screen">
      <SEO title="My Orders | MDF Studio" description="View and track your wood decor orders." />
      
      <div className="space-y-10">
        <div className="space-y-2">
          <h1 className="text-4xl font-serif text-wood-950">My Orders</h1>
          <p className="text-wood-500 font-light">Track and manage your purchases.</p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 space-y-6 bg-wood-50 rounded-[3rem] border border-wood-100">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
              <ShoppingBag className="w-8 h-8 text-wood-200" />
            </div>
            <div className="space-y-2">
              <p className="text-wood-950 font-bold">No orders yet</p>
              <p className="text-wood-500 text-sm">Start shopping to see your orders here.</p>
            </div>
            <Link 
              to="/products" 
              className="inline-block bg-wood-950 text-white px-8 py-3 rounded-full font-bold hover:bg-wood-800 transition-all text-xs uppercase tracking-widest"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order, index) => {
              const StatusIcon = STATUS_ICONS[order.status] || Clock;
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white border border-wood-100 rounded-[2rem] overflow-hidden elegant-shadow group hover:border-wood-200 transition-all"
                >
                  <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-wood-50 rounded-2xl flex items-center justify-center text-wood-300 group-hover:bg-wood-100 transition-colors">
                        <Package className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-wood-400 uppercase tracking-widest">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                        <p className="text-lg font-serif text-wood-950">Placed on {new Date(order.created_at).toLocaleDateString()}</p>
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${STATUS_COLORS[order.status]}`}>
                            <StatusIcon className="w-3 h-3" />
                            {order.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-8 border-t md:border-t-0 pt-6 md:pt-0">
                      <div className="text-right">
                        <p className="text-xs font-bold text-wood-400 uppercase tracking-widest">Total Amount</p>
                        <p className="text-xl font-bold text-wood-950">${order.total_amount.toFixed(2)}</p>
                      </div>
                      <Link 
                        to={`/order-confirmation/${order.id}`}
                        className="p-3 bg-wood-50 text-wood-950 rounded-full hover:bg-wood-950 hover:text-white transition-all shadow-sm"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
