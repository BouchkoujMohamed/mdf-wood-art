import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageCircle, 
  ExternalLink, 
  Clock, 
  CheckCircle2, 
  Truck, 
  Phone, 
  MapPin, 
  Calendar,
  X,
  ChevronRight,
  MoreVertical,
  Search,
  Filter,
  Loader2
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  'Pending': 'bg-amber-100 text-amber-700',
  'Contacted': 'bg-blue-100 text-blue-700',
  'In Production': 'bg-purple-100 text-purple-700',
  'Delivered': 'bg-green-100 text-green-700',
};

const STATUS_ICONS: Record<string, any> = {
  'Pending': Clock,
  'Contacted': Phone,
  'In Production': Truck,
  'Delivered': CheckCircle2,
};

export default function AdminCustomOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchOrders();
    
    // Real-time subscription
    const subscription = supabase
      .channel('custom_orders_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'custom_orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function fetchOrders() {
    const { data, error } = await supabase
      .from('custom_orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error) {
      setOrders(data || []);
    }
    setLoading(false);
  }

  const updateStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase
      .from('custom_orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (!error) {
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
      fetchOrders();
      alert(`Status updated to ${newStatus}`);
    }
  };

  const contactWhatsApp = (phone: string, name: string) => {
    const message = encodeURIComponent(`Hello ${name}, I received your custom wood order. Let's confirm details.`);
    const cleanPhone = phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         order.phone.includes(searchQuery);
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-serif text-wood-950">Custom Design Requests</h1>
          <p className="text-wood-500 text-sm">Manage personalized wood decor orders and customer requests.</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-wood-400" />
            <input 
              type="text" 
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-wood-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-wood-500 w-64"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-white border border-wood-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-wood-500"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Contacted">Contacted</option>
            <option value="In Production">In Production</option>
            <option value="Delivered">Delivered</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-wood-600" />
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-wood-100 overflow-hidden elegant-shadow">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-wood-50/50 border-b border-wood-100">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-wood-400">Design</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-wood-400">Customer</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-wood-400">Details</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-wood-400">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-wood-400">Date</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-wood-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wood-50">
              {filteredOrders.map((order) => {
                const StatusIcon = STATUS_ICONS[order.status] || Clock;
                return (
                  <tr key={order.id} className="hover:bg-wood-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-wood-100 border border-wood-200">
                        <img src={order.image_url} alt="Design" className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-wood-950 text-sm">{order.customer_name}</span>
                        <span className="text-xs text-wood-500">{order.phone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-wood-700 uppercase tracking-wider">{order.size} • Qty: {order.quantity}</span>
                        <span className="text-[10px] text-wood-400 italic truncate max-w-[150px]">{order.custom_text || 'No engraving'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <select 
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border outline-none focus:ring-2 focus:ring-wood-500 transition-all appearance-none cursor-pointer ${STATUS_COLORS[order.status]}`}
                      >
                        {Object.keys(STATUS_COLORS).map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-xs text-wood-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 hover:bg-wood-100 rounded-lg text-wood-400 hover:text-wood-950 transition-all"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredOrders.length === 0 && (
            <div className="p-12 text-center text-wood-400">
              No custom orders found.
            </div>
          )}
        </div>
      )}

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-wood-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-4xl rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
            >
              {/* Left: Image */}
              <div className="w-full md:w-1/2 bg-wood-50 relative">
                <img src={selectedOrder.image_url} alt="Design" className="w-full h-full object-contain" />
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="absolute top-6 left-6 p-2 bg-white/90 backdrop-blur rounded-full text-wood-950 shadow-lg md:hidden"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Right: Details */}
              <div className="w-full md:w-1/2 p-10 overflow-y-auto space-y-8 custom-scrollbar">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-serif text-wood-950">{selectedOrder.customer_name}</h2>
                    <p className="text-wood-500 text-sm">Order ID: #{selectedOrder.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedOrder(null)}
                    className="p-2 hover:bg-wood-50 rounded-full text-wood-400 hover:text-wood-950 transition-all hidden md:block"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-wood-400">Size</p>
                    <p className="text-sm font-medium text-wood-950 capitalize">{selectedOrder.size}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-wood-400">Quantity</p>
                    <p className="text-sm font-medium text-wood-950">{selectedOrder.quantity}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-wood-400">Color/Finish</p>
                    <p className="text-sm font-medium text-wood-950 capitalize">{selectedOrder.color}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-wood-400">Date</p>
                    <p className="text-sm font-medium text-wood-950">{new Date(selectedOrder.created_at).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-wood-400">Custom Text / Engraving</p>
                  <p className="p-4 bg-wood-50 rounded-2xl text-sm text-wood-900 border border-wood-100 italic">
                    {selectedOrder.custom_text || 'No custom text provided'}
                  </p>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-wood-950">Contact & Shipping</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-wood-600">
                      <Phone className="w-4 h-4 text-wood-400" />
                      {selectedOrder.phone}
                    </div>
                    <div className="flex items-start gap-3 text-sm text-wood-600">
                      <MapPin className="w-4 h-4 text-wood-400 mt-0.5" />
                      {selectedOrder.address}
                    </div>
                  </div>
                </div>

                {selectedOrder.notes && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-wood-400">Customer Notes</p>
                    <p className="text-sm text-wood-600 font-light leading-relaxed">
                      {selectedOrder.notes}
                    </p>
                  </div>
                )}

                <div className="pt-6 border-t border-wood-50 space-y-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-wood-400">Update Status</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(STATUS_COLORS).map(status => (
                      <button
                        key={status}
                        onClick={() => updateStatus(selectedOrder.id, status)}
                        className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${selectedOrder.status === status ? STATUS_COLORS[status] + ' ring-2 ring-offset-2 ring-wood-200' : 'bg-wood-50 text-wood-400 hover:bg-wood-100'}`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-8">
                  <button 
                    onClick={() => contactWhatsApp(selectedOrder.phone, selectedOrder.customer_name)}
                    className="w-full bg-[#25D366] text-white py-4 rounded-full font-bold hover:bg-[#128C7E] transition-all shadow-xl flex items-center justify-center gap-3 uppercase text-[10px] tracking-widest"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Contact via WhatsApp
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
