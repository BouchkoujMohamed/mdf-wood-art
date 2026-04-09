import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ShoppingCart, User as UserIcon, Menu, X, Globe, LogOut, LayoutDashboard, ShoppingBag } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/src/lib/utils';
import { useCart } from '@/src/hooks/useCart';
import { useAuth } from '@/src/hooks/useAuth';
import { supabase } from '@/src/services/supabase';
import MiniCart from '../cart/MiniCart';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, isAdmin } = useAuth();
  const cartItems = useCart((state) => state.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleLanguage = () => {
    const langs = ['en', 'ar', 'fr'];
    const currentIndex = langs.indexOf(i18n.language.split('-')[0]);
    const nextLang = langs[(currentIndex + 1) % langs.length];
    i18n.changeLanguage(nextLang);
  };

  const navLinks = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.products'), path: '/products' },
    { name: 'Custom Order', path: '/custom-order' },
  ];

  return (
    <>
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-6 py-4",
        isScrolled ? "bg-white/80 backdrop-blur-lg shadow-sm py-3" : "bg-transparent"
      )}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-3xl font-serif font-medium tracking-tight text-wood-950">
            MDF<span className="italic font-light text-wood-600">Studio</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-10 rtl:space-x-reverse">
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path}
                className="text-xs uppercase tracking-[0.2em] font-medium text-wood-900/70 hover:text-wood-600 transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <button 
              onClick={toggleLanguage}
              className="p-2 hover:bg-wood-100 rounded-full transition-colors flex items-center space-x-1"
            >
              <Globe className="w-4 h-4 text-wood-700" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-wood-700">{i18n.language.split('-')[0]}</span>
            </button>
            
            <button 
              onClick={() => setIsCartOpen(true)}
              className="p-2 hover:bg-wood-100 rounded-full transition-colors relative"
            >
              <ShoppingCart className="w-5 h-5 text-wood-800" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 bg-wood-800 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                {isAdmin ? (
                  <Link to="/admin" className="p-2 hover:bg-wood-100 rounded-full transition-colors flex items-center gap-2">
                    <LayoutDashboard className="w-5 h-5 text-wood-600" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-wood-600 hidden lg:block">Dashboard</span>
                  </Link>
                ) : (
                  <Link to="/my-orders" className="p-2 hover:bg-wood-100 rounded-full transition-colors flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-wood-600" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-wood-600 hidden lg:block">My Orders</span>
                  </Link>
                )}
                <Link to="/profile" className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                  <UserIcon className="w-5 h-5 text-stone-600" />
                </Link>
                <button 
                  onClick={handleLogout}
                  className="p-2 hover:bg-stone-100 rounded-full transition-colors text-stone-600"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link to="/auth" className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                <UserIcon className="w-5 h-5 text-stone-600" />
              </Link>
            )}

            <button 
              className="md:hidden p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white border-t border-stone-100 p-6 space-y-4 shadow-xl">
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path}
                className="block text-lg font-medium text-stone-800"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
          </div>
        )}
      </nav>

      <MiniCart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
