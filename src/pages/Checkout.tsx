import { useCart } from '../hooks/useCart';
import React, { useState } from 'react';
import { ArrowLeft, CreditCard, Truck, ShieldCheck, ChevronRight, Loader2, Banknote } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MultiLang } from '../types';
import { motion } from 'motion/react';
import { supabase } from '../services/supabase';
import { useAuth } from '../hooks/useAuth';

export default function Checkout() {
  const { t, i18n } = useTranslation();
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'cod'
  });

  const currentLang = (i18n.language.split('-')[0] || 'en') as keyof MultiLang;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    try {
      // 1. Create Order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total_amount: total + 12, // Including shipping
          status: 'pending',
          shipping_address: {
            full_name: `${formData.firstName} ${formData.lastName}`,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            postal_code: formData.postalCode
          },
          payment_method: formData.paymentMethod
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create Order Items
      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        price_at_time: item.price
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // 3. Success
      clearCart();
      navigate(`/order-confirmation/${order.id}`);
    } catch (err) {
      console.error('Error placing order:', err);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="pt-48 pb-24 px-6 text-center space-y-6 min-h-screen">
        <h1 className="text-4xl font-serif text-wood-950">{t('common.emptyCart')}</h1>
        <Link to="/products" className="text-wood-600 hover:underline inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          {t('common.back')}
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Left Side: Forms */}
        <div className="lg:col-span-7 space-y-12">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 text-[10px] uppercase tracking-widest font-bold text-wood-400"
          >
            <span className={step >= 1 ? "text-wood-950" : ""}>Shipping</span>
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            <span className={step >= 2 ? "text-wood-950" : ""}>Payment</span>
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            <span className={step >= 3 ? "text-wood-950" : ""}>Review</span>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-10"
          >
            <div className="space-y-8">
              <h1 className="text-4xl font-serif text-wood-950">Shipping Details</h1>
              
              <form id="checkout-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">{t('common.firstName')}</label>
                  <input 
                    required
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    type="text" 
                    className="w-full px-4 py-3 bg-white border border-wood-200 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">{t('common.lastName')}</label>
                  <input 
                    required
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    type="text" 
                    className="w-full px-4 py-3 bg-white border border-wood-200 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">{t('common.phone')}</label>
                  <input 
                    required
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    type="tel" 
                    placeholder="+212 6XX-XXXXXX"
                    className="w-full px-4 py-3 bg-white border border-wood-200 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">{t('common.address')}</label>
                  <input 
                    required
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    type="text" 
                    className="w-full px-4 py-3 bg-white border border-wood-200 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">{t('common.city')}</label>
                  <input 
                    required
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    type="text" 
                    className="w-full px-4 py-3 bg-white border border-wood-200 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">{t('common.postalCode')}</label>
                  <input 
                    required
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    type="text" 
                    className="w-full px-4 py-3 bg-white border border-wood-200 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                  />
                </div>
              </form>
            </div>

            <div className="space-y-8 pt-4">
              <h2 className="text-2xl font-serif text-wood-950">{t('common.paymentMethod')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`flex items-center justify-between p-6 rounded-2xl border cursor-pointer transition-all ${formData.paymentMethod === 'cod' ? 'border-wood-950 bg-wood-50' : 'border-wood-100 bg-white hover:border-wood-200'}`}>
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${formData.paymentMethod === 'cod' ? 'bg-wood-950 text-white' : 'bg-wood-100 text-wood-600'}`}>
                      <Banknote className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-wood-950">{t('common.cashOnDelivery')}</p>
                      <p className="text-[10px] text-wood-400 uppercase tracking-widest">Pay when you receive</p>
                    </div>
                  </div>
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    value="cod" 
                    checked={formData.paymentMethod === 'cod'}
                    onChange={handleInputChange}
                    className="w-4 h-4 accent-wood-950" 
                  />
                </label>
                <label className={`flex items-center justify-between p-6 rounded-2xl border cursor-not-allowed opacity-50 transition-all border-wood-100 bg-white`}>
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-wood-100 text-wood-600">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-wood-950">Credit Card</p>
                      <p className="text-[10px] text-wood-400 uppercase tracking-widest">Coming soon</p>
                    </div>
                  </div>
                  <input type="radio" disabled className="w-4 h-4" />
                </label>
              </div>
            </div>
          </motion.div>

          <div className="pt-8 border-t border-wood-100 flex justify-between items-center">
            <button onClick={() => navigate('/cart')} className="flex items-center gap-2 text-wood-500 hover:text-wood-950 transition-colors uppercase text-[10px] font-bold tracking-widest">
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              {t('common.back')}
            </button>
            <button 
              form="checkout-form"
              type="submit"
              disabled={loading}
              className="bg-wood-950 text-white px-12 py-4 rounded-full font-bold hover:bg-wood-800 transition-all shadow-xl uppercase text-[10px] tracking-widest flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('common.processing')}
                </>
              ) : (
                t('common.placeOrder')
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Order Summary */}
        <div className="lg:col-span-5">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="sticky top-32 bg-white p-10 rounded-[2.5rem] border border-wood-100 elegant-shadow space-y-8"
          >
            <h2 className="text-2xl font-serif text-wood-950">{t('common.summary')}</h2>
            
            <div className="space-y-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-wood-50 flex-shrink-0">
                    <img src={item.image_url} alt={item.name[currentLang]} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-grow flex flex-col justify-center">
                    <h4 className="font-serif text-wood-900 text-sm">{item.name[currentLang]}</h4>
                    <p className="text-[10px] text-wood-400 uppercase tracking-widest">Qty: {item.quantity}</p>
                    <p className="font-bold text-wood-950 text-sm mt-1">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-6 border-t border-wood-50">
              <div className="flex justify-between text-xs text-wood-600 uppercase tracking-widest">
                <span>{t('common.subtotal')}</span>
                <span className="font-bold text-wood-950">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-wood-600 uppercase tracking-widest">
                <span>{t('common.shipping')}</span>
                <span className="font-bold text-wood-950">$12.00</span>
              </div>
              <div className="flex justify-between text-xl font-serif text-wood-950 pt-4 border-t border-wood-50">
                <span>{t('common.total')}</span>
                <span>${(total + 12).toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-4 pt-6">
              <div className="flex items-center gap-3 text-[10px] text-wood-500 uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                Secure SSL encrypted payment
              </div>
              <div className="flex items-center gap-3 text-[10px] text-wood-500 uppercase tracking-widest">
                <Truck className="w-4 h-4 text-wood-600" />
                Carbon neutral delivery
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
