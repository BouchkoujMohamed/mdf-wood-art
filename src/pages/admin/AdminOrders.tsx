import { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Eye,
  CheckCircle2,
  Clock,
  XCircle,
  Truck,
  MessageCircle
} from 'lucide-react';
import { supabase } from '../../services/supabase';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchOrders();

    // Real-time subscription
    const subscription = supabase
      .channel('orders-admin')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function fetchOrders() {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) setOrders(data);
    setLoading(false);
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(search.toLowerCase()) || 
      (order.shipping_address?.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (order.shipping_address?.phone || '').includes(search);
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'delivered': return 'text-green-600 bg-green-50 border-green-100';
      case 'cancelled': return 'text-red-600 bg-red-50 border-red-100';
      case 'processing': return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'shipped': return 'text-purple-600 bg-purple-50 border-purple-100';
      default: return 'text-amber-600 bg-amber-50 border-amber-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return <CheckCircle2 className="w-3 h-3" />;
      case 'cancelled': return <XCircle className="w-3 h-3" />;
      case 'processing': return <Clock className="w-3 h-3" />;
      case 'shipped': return <Truck className="w-3 h-3" />;
      default: return <Clock className="w-3 h-3" />;
    }
  };

  async function updateStatus(id: string, newStatus: string) {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', id);

    if (!error) {
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
      alert(`Order status updated to ${newStatus}`);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-serif text-wood-950">Orders</h1>
        <p className="text-sm text-stone-500">Track and manage customer orders and deliveries.</p>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input 
            type="text" 
            placeholder="Search by Order ID, name or phone..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-100 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-wood-500 transition-all"
          />
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-12 pr-10 py-3 bg-stone-50 border border-stone-100 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-wood-500 transition-all appearance-none"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-[2.5rem] border border-stone-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-stone-50/50 text-stone-400 text-[10px] uppercase tracking-widest font-bold">
                <th className="px-8 py-6">Order ID</th>
                <th className="px-8 py-6">Customer</th>
                <th className="px-8 py-6">Total</th>
                <th className="px-8 py-6">Status</th>
                <th className="px-8 py-6">Date</th>
                <th className="px-8 py-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              <AnimatePresence>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-8 py-20 text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-wood-400 mx-auto" />
                    </td>
                  </tr>
                ) : paginatedOrders.length > 0 ? (
                  paginatedOrders.map((order) => (
                    <motion.tr 
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm text-stone-600 hover:bg-stone-50/50 transition-colors group"
                    >
                      <td className="px-8 py-5">
                        <p className="font-bold text-stone-900">#{order.id.slice(0, 8).toUpperCase()}</p>
                        <p className="text-[10px] text-stone-400 font-mono uppercase tracking-wider">{order.payment_method === 'cod' ? 'Cash on Delivery' : 'Paid'}</p>
                      </td>
                      <td className="px-8 py-5">
                        <p className="font-bold text-stone-900">{order.shipping_address?.full_name || 'Guest'}</p>
                        <p className="text-xs text-stone-400">{order.shipping_address?.phone || 'No Phone'}</p>
                      </td>
                      <td className="px-8 py-5 font-bold text-stone-900">${order.total_amount.toFixed(2)}</td>
                      <td className="px-8 py-5">
                        <select 
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border outline-none focus:ring-2 focus:ring-wood-500 transition-all appearance-none cursor-pointer ${getStatusStyle(order.status)}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-8 py-5 text-xs text-stone-400">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <a 
                            href={`https://wa.me/${(order.shipping_address?.phone || '').replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 hover:bg-green-50 hover:text-green-600 rounded-lg transition-all border border-transparent hover:border-green-100"
                            title="Contact on WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <Link 
                            to={`/admin/orders/${order.id}`}
                            className="p-2 hover:bg-white hover:text-wood-950 rounded-lg transition-all border border-transparent hover:border-stone-200"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          {order.status !== 'delivered' && (
                            <button 
                              onClick={() => updateStatus(order.id, 'delivered')}
                              className="p-2 hover:bg-green-50 hover:text-green-600 rounded-lg transition-all border border-transparent hover:border-green-100"
                              title="Mark as Delivered"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-8 py-20 text-center space-y-4">
                      <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto text-stone-300">
                        <ShoppingBag className="w-8 h-8" />
                      </div>
                      <p className="text-stone-400 text-sm font-light">No orders found.</p>
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-6 bg-stone-50/30 border-t border-stone-50 flex justify-between items-center">
            <p className="text-xs text-stone-400 font-medium">
              Showing <span className="text-stone-900">{(page - 1) * itemsPerPage + 1}</span> to <span className="text-stone-900">{Math.min(page * itemsPerPage, filteredOrders.length)}</span> of <span className="text-stone-900">{filteredOrders.length}</span> orders
            </p>
            <div className="flex gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="p-2 bg-white border border-stone-200 rounded-xl disabled:opacity-50 transition-all hover:bg-stone-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                className="p-2 bg-white border border-stone-200 rounded-xl disabled:opacity-50 transition-all hover:bg-stone-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
