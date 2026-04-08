import { useCart } from '../hooks/useCart';
import { useTranslation } from 'react-i18next';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MultiLang } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export default function Cart() {
  const { t, i18n } = useTranslation();
  const { items, total, removeItem, updateQuantity } = useCart();

  const currentLang = (i18n.language.split('-')[0] || 'en') as keyof MultiLang;

  if (items.length === 0) {
    return (
      <div className="pt-48 pb-24 px-6 max-w-7xl mx-auto text-center space-y-8 min-h-screen">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-24 h-24 bg-wood-50 rounded-full flex items-center justify-center mx-auto text-wood-300"
        >
          <ShoppingBag className="w-12 h-12" />
        </motion.div>
        <div className="space-y-4">
          <h1 className="text-4xl font-serif text-wood-950">{t('common.emptyCart')}</h1>
          <p className="text-wood-500 max-w-md mx-auto font-light">
            {t('common.emptyCartDesc')}
          </p>
        </div>
        <Link 
          to="/products" 
          className="inline-flex items-center gap-3 bg-wood-950 text-white px-10 py-4 rounded-full font-bold hover:bg-wood-800 transition-all shadow-xl"
        >
          {t('common.startShopping')} <ArrowRight className="w-5 h-5 rtl:rotate-180" />
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto space-y-12 min-h-screen">
      <motion.h1 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl font-serif text-wood-950 tracking-tight"
      >
        {t('nav.cart')}
      </motion.h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-8 space-y-8">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div 
                key={item.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex flex-col sm:flex-row gap-8 p-8 bg-white rounded-[2rem] border border-wood-100 elegant-shadow group"
              >
                <div className="w-full sm:w-40 aspect-square rounded-2xl overflow-hidden bg-wood-50 flex-shrink-0">
                  <img 
                    src={item.image_url} 
                    alt={item.name[currentLang]} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                </div>
                
                <div className="flex-grow flex flex-col justify-between py-2">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl text-wood-950">{item.name[currentLang]}</h3>
                      <p className="text-wood-500 text-xs uppercase tracking-widest">{(item as any).category}</p>
                    </div>
                    <button 
                      onClick={() => removeItem(item.id)}
                      className="p-2 text-wood-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex justify-between items-center mt-6 sm:mt-0">
                    <div className="flex items-center gap-6 bg-wood-50 rounded-full px-4 py-2 border border-wood-100">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 hover:text-wood-950 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-wood-950 text-sm w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 hover:text-wood-950 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="font-serif text-2xl text-wood-950">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-4 space-y-8"
        >
          <div className="bg-white p-10 rounded-[2.5rem] border border-wood-100 elegant-shadow space-y-8">
            <h2 className="text-2xl font-serif text-wood-950">{t('common.summary')}</h2>
            
            <div className="space-y-5 text-sm">
              <div className="flex justify-between text-wood-600">
                <span>{t('common.subtotal')}</span>
                <span className="text-wood-950 font-medium">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-wood-600">
                <span>{t('common.shipping')}</span>
                <span className="text-wood-950 font-medium">{t('common.shippingCalculated')}</span>
              </div>
              <div className="pt-6 border-t border-wood-50 flex justify-between text-xl font-serif text-wood-950">
                <span>{t('common.total')}</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <Link 
              to="/checkout"
              className="w-full bg-wood-950 text-white py-5 rounded-full font-bold hover:bg-wood-800 transition-all flex items-center justify-center gap-3 shadow-xl"
            >
              {t('common.checkout')} <ArrowRight className="w-5 h-5 rtl:rotate-180" />
            </Link>
          </div>

          <div className="bg-wood-100 p-8 rounded-[2rem] border border-wood-200">
            <p className="text-wood-800 text-xs font-medium leading-relaxed">
              {t('common.freeShipping', { amount: (150 - total > 0 ? 150 - total : 0).toFixed(2) })}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
