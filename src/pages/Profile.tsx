import { useAuth } from '../hooks/useAuth';
import { useTranslation } from 'react-i18next';
import { User, Settings, Package, Heart, LogOut, ChevronRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

export default function Profile() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      if (!user) return;
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!error) {
        setOrders(data);
      }
      setLoading(false);
    }

    fetchOrders();
  }, [user]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (!user) return <div className="pt-32 px-6 max-w-7xl mx-auto min-h-screen text-wood-500 font-serif">{t('common.loginToViewProfile')}</div>;

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto space-y-12 min-h-screen">
      <div className="flex flex-col md:flex-row gap-16">
        {/* Sidebar */}
        <div className="w-full md:w-80 space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-8 bg-white rounded-[2.5rem] border border-wood-100 elegant-shadow text-center space-y-6"
          >
            <div className="w-24 h-24 bg-wood-50 rounded-full flex items-center justify-center mx-auto text-wood-600">
              <User className="w-12 h-12" />
            </div>
            <div>
              <h2 className="text-2xl font-serif text-wood-950">{user.user_metadata.full_name || 'User'}</h2>
              <p className="text-xs text-wood-400 font-light tracking-wider">{user.email}</p>
            </div>
          </motion.div>

          <nav className="space-y-3">
            <button className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border border-wood-100 shadow-sm text-wood-700 hover:bg-wood-50 transition-all group">
              <Package className="w-5 h-5 text-wood-400 group-hover:text-wood-950" />
              <span className="text-sm font-medium">{t('common.myOrders')}</span>
            </button>
            <button className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border border-wood-100 shadow-sm text-wood-700 hover:bg-wood-50 transition-all group">
              <Heart className="w-5 h-5 text-wood-400 group-hover:text-wood-950" />
              <span className="text-sm font-medium">{t('common.wishlist')}</span>
            </button>
            <button className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border border-wood-100 shadow-sm text-wood-700 hover:bg-wood-50 transition-all group">
              <Settings className="w-5 h-5 text-wood-400 group-hover:text-wood-950" />
              <span className="text-sm font-medium">{t('common.settings')}</span>
            </button>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border border-wood-100 shadow-sm text-red-600 hover:bg-red-50 transition-all group"
            >
              <LogOut className="w-5 h-5 opacity-60 group-hover:opacity-100" />
              <span className="text-sm font-medium">{t('common.logout')}</span>
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="flex-grow space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-10 rounded-[2.5rem] border border-wood-100 elegant-shadow space-y-8"
          >
            <h2 className="text-3xl font-serif text-wood-950">{t('common.recentOrders')}</h2>
            
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-24 bg-wood-50 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Link 
                    key={order.id}
                    to={`/order-confirmation/${order.id}`}
                    className="flex items-center justify-between p-6 bg-wood-50 rounded-2xl border border-wood-100 hover:border-wood-300 transition-all group"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-wood-400">
                        <Package className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-sm font-serif text-wood-950">#{order.id.slice(0, 8).toUpperCase()}</p>
                        <div className="flex items-center gap-2 text-[10px] text-wood-400 uppercase tracking-widest font-bold mt-1">
                          <Clock className="w-3 h-3" />
                          {new Date(order.created_at).toLocaleDateString()}
                          <span className="mx-2">•</span>
                          <span className="text-wood-600">{order.status}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-lg font-serif text-wood-950">${order.total_amount.toFixed(2)}</p>
                      <ChevronRight className="w-5 h-5 text-wood-300 group-hover:text-wood-950 transition-colors rtl:rotate-180" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-24 space-y-6">
                <div className="w-20 h-20 bg-wood-50 rounded-full flex items-center justify-center mx-auto text-wood-200">
                  <Package className="w-10 h-10" />
                </div>
                <p className="text-wood-400 text-sm font-light">{t('common.noOrders')}</p>
                <Link to="/products" className="inline-block text-wood-950 font-bold border-b border-wood-950 pb-1 text-sm uppercase tracking-widest">{t('common.startShopping')}</Link>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
