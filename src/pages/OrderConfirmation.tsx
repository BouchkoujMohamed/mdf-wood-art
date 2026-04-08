import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, ShoppingBag, ArrowRight, Calendar, MapPin, Phone, CreditCard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { supabase } from '../services/supabase';

export default function OrderConfirmation() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

      if (!error) {
        setOrder(data);
      }
      setLoading(false);
    }

    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="pt-48 pb-24 px-6 text-center min-h-screen">
        <div className="animate-pulse space-y-8">
          <div className="w-20 h-20 bg-wood-100 rounded-full mx-auto" />
          <div className="h-8 bg-wood-100 rounded w-64 mx-auto" />
          <div className="h-4 bg-wood-100 rounded w-48 mx-auto" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="pt-48 pb-24 px-6 text-center min-h-screen">
        <h1 className="text-3xl font-serif text-wood-950">Order not found</h1>
        <Link to="/products" className="text-wood-600 hover:underline mt-4 inline-block">Return to shop</Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 px-6 max-w-3xl mx-auto min-h-screen space-y-12">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center space-y-6"
      >
        <div className="w-24 h-24 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-serif text-wood-950">{t('common.orderSuccess')}</h1>
          <p className="text-wood-500 font-light max-w-md mx-auto">
            {t('common.orderSuccessDesc')}
          </p>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-[2.5rem] border border-wood-100 elegant-shadow overflow-hidden"
      >
        <div className="p-8 sm:p-10 border-b border-wood-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-widest font-bold text-wood-400">{t('common.orderNumber')}</p>
            <p className="text-lg font-serif text-wood-950">#{order.id.slice(0, 8).toUpperCase()}</p>
          </div>
          <div className="flex items-center gap-2 text-wood-600">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">{new Date(order.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="p-8 sm:p-10 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-wood-950 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-wood-400" />
                {t('common.address')}
              </h3>
              <div className="text-sm text-wood-600 space-y-1 font-light">
                <p className="font-bold text-wood-950">{order.shipping_address.full_name}</p>
                <p>{order.shipping_address.address}</p>
                <p>{order.shipping_address.city}, {order.shipping_address.postal_code}</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-wood-950 flex items-center gap-2">
                <Phone className="w-4 h-4 text-wood-400" />
                {t('common.phone')}
              </h3>
              <p className="text-sm text-wood-600 font-light">{order.shipping_address.phone}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-wood-950 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-wood-400" />
              {t('common.paymentMethod')}
            </h3>
            <p className="text-sm text-wood-600 font-light">
              {order.payment_method === 'cod' ? t('common.cashOnDelivery') : order.payment_method}
            </p>
          </div>

          <div className="pt-10 border-t border-wood-50 space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-wood-950">{t('common.summary')}</h3>
            <div className="space-y-4">
              {order.order_items.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-4">
                    <span className="text-wood-400 font-mono text-xs">{item.quantity}x</span>
                    <span className="text-wood-950">{item.products.name[i18n.language.split('-')[0] || 'en']}</span>
                  </div>
                  <span className="text-wood-950 font-medium">${(item.price_at_time * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="pt-6 border-t border-wood-50 flex justify-between items-center">
              <span className="text-lg font-serif text-wood-950">{t('common.total')}</span>
              <span className="text-2xl font-serif text-wood-950">${order.total_amount.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
        <Link 
          to="/products"
          className="inline-flex items-center gap-3 bg-wood-950 text-white px-10 py-4 rounded-full font-bold hover:bg-wood-800 transition-all shadow-xl"
        >
          {t('common.continueShopping')} <ArrowRight className="w-5 h-5 rtl:rotate-180" />
        </Link>
        <Link 
          to="/profile"
          className="inline-flex items-center gap-3 text-wood-600 hover:text-wood-950 font-bold transition-all"
        >
          <ShoppingBag className="w-5 h-5" />
          View My Orders
        </Link>
      </div>
    </div>
  );
}
