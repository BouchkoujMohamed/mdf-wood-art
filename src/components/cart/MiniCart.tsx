import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ShoppingBag, X, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { motion, AnimatePresence } from 'motion/react';
import { MultiLang } from '../../types';

interface MiniCartProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MiniCart({ isOpen, onClose }: MiniCartProps) {
  const { t, i18n } = useTranslation();
  const { items, total, removeItem } = useCart();
  const currentLang = (i18n.language.split('-')[0] || 'en') as keyof MultiLang;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]"
          />
          
          {/* Sidebar */}
          <motion.div
            initial={{ x: i18n.dir() === 'rtl' ? -400 : 400 }}
            animate={{ x: 0 }}
            exit={{ x: i18n.dir() === 'rtl' ? -400 : 400 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed top-0 ${i18n.dir() === 'rtl' ? 'left-0' : 'right-0'} h-full w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col`}
          >
            <div className="p-6 border-bottom border-wood-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-wood-950" />
                <h2 className="text-xl font-serif text-wood-950">{t('nav.cart')}</h2>
                <span className="bg-wood-100 text-wood-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {items.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-wood-50 rounded-full transition-colors">
                <X className="w-5 h-5 text-wood-400" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 bg-wood-50 rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-8 h-8 text-wood-200" />
                  </div>
                  <p className="text-wood-500 font-serif">{t('common.emptyCart')}</p>
                  <Link 
                    to="/products" 
                    onClick={onClose}
                    className="text-wood-950 font-bold uppercase text-[10px] tracking-widest hover:underline"
                  >
                    {t('common.startShopping')}
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-4 group">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-wood-50 flex-shrink-0">
                      <img 
                        src={item.image_url} 
                        alt={item.name[currentLang]} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-grow space-y-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-serif text-wood-950 text-sm">{item.name[currentLang]}</h3>
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="text-wood-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-wood-400 text-[10px] uppercase tracking-widest">{(item as any).category}</p>
                      <div className="flex justify-between items-center pt-1">
                        <span className="text-xs text-wood-500">Qty: {item.quantity}</span>
                        <span className="font-bold text-wood-950 text-sm">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 bg-wood-50 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-wood-500 uppercase text-[10px] font-bold tracking-widest">{t('common.total')}</span>
                  <span className="text-2xl font-serif text-wood-950">${total.toFixed(2)}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Link 
                    to="/cart" 
                    onClick={onClose}
                    className="py-4 rounded-full border border-wood-200 text-wood-950 font-bold text-xs uppercase tracking-widest text-center hover:bg-white transition-all"
                  >
                    {t('nav.cart')}
                  </Link>
                  <Link 
                    to="/checkout" 
                    onClick={onClose}
                    className="py-4 rounded-full bg-wood-950 text-white font-bold text-xs uppercase tracking-widest text-center hover:bg-wood-800 transition-all flex items-center justify-center gap-2"
                  >
                    {t('common.checkout')}
                    <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
