import { useState, useEffect } from 'react';
import { 
  Package, 
  Users, 
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Loader2,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { supabase } from '../services/supabase';
import { motion } from 'motion/react';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();

    // Real-time subscriptions
    const productsSub = supabase
      .channel('dashboard-products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => fetchDashboardData())
      .subscribe();

    const ordersSub = supabase
      .channel('dashboard-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => fetchDashboardData())
      .subscribe();

    const profilesSub = supabase
      .channel('dashboard-profiles')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => fetchDashboardData())
      .subscribe();

    return () => {
      productsSub.unsubscribe();
      ordersSub.unsubscribe();
      profilesSub.unsubscribe();
    };
  }, []);

  async function fetchDashboardData() {
    setLoading(true);
    
    // Fetch Orders for stats
    const { data: orders } = await supabase.from('orders').select('*');
    const { data: products } = await supabase.from('products').select('*', { count: 'exact' });
    const { data: profiles } = await supabase.from('profiles').select('*', { count: 'exact' });
    const { data: recent } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    if (orders) {
      const totalRevenue = orders.reduce((acc, order) => acc + Number(order.total_amount), 0);
      const totalOrders = orders.length;
      
      setStats([
        { label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, trend: '+12.5%', color: 'bg-green-50 text-green-700', isUp: true },
        { label: 'Total Orders', value: totalOrders.toString(), icon: ShoppingBag, trend: '+8.2%', color: 'bg-blue-50 text-blue-700', isUp: true },
        { label: 'Products', value: products?.length.toString() || '0', icon: Package, trend: '0%', color: 'bg-amber-50 text-amber-700', isUp: true },
        { label: 'Customers', value: profiles?.length.toString() || '0', icon: Users, trend: '+15.3%', color: 'bg-purple-50 text-purple-700', isUp: true },
      ]);
    }

    if (recent) setRecentOrders(recent);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-wood-600" />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="space-y-1">
        <h1 className="text-3xl font-serif text-wood-950">Dashboard Overview</h1>
        <p className="text-sm text-stone-500">Welcome back, here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div 
            key={stat.label} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm space-y-4"
          >
            <div className="flex justify-between items-start">
              <div className={`p-3 rounded-2xl ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className={`text-xs font-bold flex items-center gap-1 px-2 py-1 rounded-full ${stat.isUp ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                {stat.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.trend}
              </span>
            </div>
            <div>
              <p className="text-sm text-stone-500 font-medium">{stat.label}</p>
              <h3 className="text-2xl font-bold text-stone-900">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white rounded-[2.5rem] border border-stone-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-stone-50 flex justify-between items-center">
            <h2 className="text-xl font-serif text-wood-950">Recent Orders</h2>
            <button className="text-xs font-bold text-wood-600 hover:text-wood-950 transition-colors uppercase tracking-widest">
              View All
            </button>
          </div>
          <div className="divide-y divide-stone-50">
            {recentOrders.map((order) => (
              <div key={order.id} className="p-6 flex items-center justify-between hover:bg-stone-50/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-stone-50 rounded-xl flex items-center justify-center text-stone-400">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-stone-900">#{order.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">{order.shipping_address?.full_name || 'Guest'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-stone-900">${order.total_amount.toFixed(2)}</p>
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${order.status === 'delivered' ? 'text-green-600' : 'text-amber-600'}`}>
                    {order.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions or Other Stats */}
        <div className="bg-wood-950 rounded-[2.5rem] p-10 text-white space-y-8 relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <h2 className="text-2xl font-serif">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              <button className="p-6 bg-white/10 hover:bg-white/20 rounded-3xl transition-all text-left space-y-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold">Add Product</p>
              </button>
              <button className="p-6 bg-white/10 hover:bg-white/20 rounded-3xl transition-all text-left space-y-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold">View Reports</p>
              </button>
            </div>
            <div className="pt-4">
              <p className="text-sm text-wood-300 font-light leading-relaxed">
                Need help managing your store? Check out our documentation or contact support.
              </p>
            </div>
          </div>
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>
      </div>
    </div>
  );
}
