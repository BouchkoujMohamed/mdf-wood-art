import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '../services/supabase';
import { Product, MultiLang } from '../types';
import { useCart } from '../hooks/useCart';
import { ShoppingCart, Filter, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import SEO from '../components/common/SEO';

export default function Products() {
  const { t, i18n } = useTranslation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  
  const addItem = useCart((state) => state.addItem);
  const currentLang = (i18n.language.split('-')[0] || 'en') as keyof MultiLang;

  useEffect(() => {
    async function fetchProducts() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, categories(name)')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setProducts(data || []);
      } catch (err) {
        console.error('Error fetching products:', err);
        // Fallback to mock data for demo
        setProducts([
          { 
            id: '00000000-0000-0000-0000-000000000001', 
            name: { en: 'Mandala Wall Art', ar: 'ماندالا جدارية', fr: 'Art mural Mandala' }, 
            price: 45, 
            category_id: '1', 
            image_url: 'https://picsum.photos/seed/mdf1/600/600', 
            description: { en: 'Intricate MDF mandala.', ar: 'ماندالا MDF معقدة.', fr: 'Mandala en MDF complexe.' }, 
            stock: 10, 
            created_at: '',
            categories: { name: { en: 'Wall Decor', ar: 'ديكور حائط', fr: 'Décoration Murale' } }
          } as any,
          { 
            id: '00000000-0000-0000-0000-000000000002', 
            name: { en: 'Geometric Shelf', ar: 'رف هندسي', fr: 'Étagère géométrique' }, 
            price: 89, 
            category_id: '2', 
            image_url: 'https://picsum.photos/seed/mdf2/600/600', 
            description: { en: 'Modern geometric shelf.', ar: 'رف هندسي حديث.', fr: 'Étagère géométrique moderne.' }, 
            stock: 5, 
            created_at: '',
            categories: { name: { en: 'Furniture', ar: 'أثاث', fr: 'Meubles' } }
          } as any,
          { 
            id: '00000000-0000-0000-0000-000000000003', 
            name: { en: 'Wooden Clock', ar: 'ساعة خشبية', fr: 'Horloge en bois' }, 
            price: 35, 
            category_id: '3', 
            image_url: 'https://picsum.photos/seed/mdf3/600/600', 
            description: { en: 'Minimalist wooden clock.', ar: 'ساعة خشبية بسيطة.', fr: 'Horloge en bois minimaliste.' }, 
            stock: 15, 
            created_at: '',
            categories: { name: { en: 'Custom Pieces', ar: 'قطع مخصصة', fr: 'Pièces Personnalisées' } }
          } as any,
        ]);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => (p as any).categories?.name?.[currentLang] || 'General'));
    return Array.from(cats);
  }, [products, currentLang]);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.name[currentLang].toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = !selectedCategory || (product as any).categories?.name?.[currentLang] === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory, currentLang]);

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto space-y-12 min-h-screen">
      <SEO 
        title={t('products.seoTitle', 'Shop Products')} 
        description={t('products.seoDesc', 'Browse our collection of premium MDF wood decor.')}
      />
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="space-y-2">
          <h1 className="text-4xl font-serif text-wood-950 tracking-tight">{t('collections.title')}</h1>
          <p className="text-wood-500">{t('collections.subtitle')}</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-wood-400 group-focus-within:text-wood-600 transition-colors" />
            <input 
              type="text" 
              placeholder={t('common.search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-wood-200 rounded-full text-sm focus:ring-2 focus:ring-wood-500 outline-none w-full md:w-64 transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-wood-400 hover:text-wood-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-full border transition-all ${showFilters ? 'bg-wood-950 text-white border-wood-950' : 'bg-white border-wood-200 text-wood-600 hover:bg-wood-50'}`}
          >
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showFilters && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-3 pb-4">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${!selectedCategory ? 'bg-wood-950 text-white' : 'bg-wood-50 text-wood-600 hover:bg-wood-100'}`}
              >
                {t('common.all')}
              </button>
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${selectedCategory === category ? 'bg-wood-950 text-white' : 'bg-wood-50 text-wood-600 hover:bg-wood-100'}`}
                >
                  {category}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="animate-pulse space-y-4">
              <div className="aspect-square bg-wood-100 rounded-3xl"></div>
              <div className="h-4 bg-wood-100 rounded w-3/4"></div>
              <div className="h-4 bg-wood-100 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : (
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <motion.div 
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="group space-y-4"
              >
                <div className="aspect-square rounded-3xl overflow-hidden bg-wood-100 relative shadow-sm border border-wood-100">
                  <Link to={`/products/${product.id}`}>
                    <img 
                      src={product.image_url} 
                      alt={product.name[currentLang]} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                      referrerPolicy="no-referrer"
                    />
                  </Link>
                  <button 
                    onClick={() => addItem(product)}
                    className="absolute bottom-4 right-4 bg-white p-3 rounded-2xl shadow-lg opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:bg-wood-950 hover:text-white"
                  >
                    <ShoppingCart className="w-5 h-5" />
                  </button>
                </div>
                <Link to={`/products/${product.id}`} className="block space-y-1">
                  <h3 className="font-serif text-xl text-wood-950 group-hover:text-wood-600 transition-colors">{product.name[currentLang]}</h3>
                  <p className="text-wood-500 text-xs uppercase tracking-widest">{(product as any).categories?.name?.[currentLang]}</p>
                  <p className="font-bold text-wood-950">${product.price.toFixed(2)}</p>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {!loading && filteredProducts.length === 0 && (
        <div className="text-center py-24 space-y-4">
          <div className="w-20 h-20 bg-wood-50 rounded-full flex items-center justify-center mx-auto">
            <Search className="w-8 h-8 text-wood-300" />
          </div>
          <p className="text-wood-500 font-serif text-xl">{t('common.noResults')}</p>
          <button 
            onClick={() => { setSearchQuery(''); setSelectedCategory(null); }}
            className="text-wood-950 font-bold uppercase text-xs tracking-widest hover:underline"
          >
            {t('common.clearFilters')}
          </button>
        </div>
      )}
    </div>
  );
}
