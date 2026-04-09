import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '../services/supabase';
import { Product, MultiLang } from '../types';
import { useCart } from '../hooks/useCart';
import { ShoppingCart, ArrowLeft, Star, Shield, Truck, RefreshCw, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SEO from '../components/common/SEO';

export default function ProductDetail() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const addItem = useCart((state) => state.addItem);

  const currentLang = (i18n.language.split('-')[0] || 'en') as keyof MultiLang;

  useEffect(() => {
    async function fetchProduct() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setProduct(data);
      } catch (err) {
        console.error('Error fetching product:', err);
        // Mock fallback
        setProduct({
          id: id || '00000000-0000-0000-0000-000000000001',
          name: { en: 'Premium Mandala Wall Art', ar: 'ماندالا جدارية فاخرة', fr: 'Art mural Mandala Premium' },
          price: 45,
          category_id: '1',
          image_url: 'https://picsum.photos/seed/wood1/1000/1000',
          description: { 
            en: 'This stunning mandala wall art is handcrafted from high-quality MDF wood. Its intricate geometric patterns create a mesmerizing focal point for any room. Perfect for living rooms, bedrooms, or meditation spaces.',
            ar: 'هذا الفن الجداري الرائع للماندالا مصنوع يدوياً من خشب MDF عالي الجودة. تخلق أنماطه الهندسية المعقدة نقطة تركيز ساحرة لأي غرفة. مثالي لغرف المعيشة أو غرف النوم أو مساحات التأمل.',
            fr: 'Cet art mural mandala époustouflant est fabriqué à la main à partir de bois MDF de haute qualité. Ses motifs géométriques complexes créent un point focal fascinant pour n\'importe quelle pièce. Parfait pour les salons, les chambres ou les espaces de méditation.'
          },
          stock: 10,
          created_at: ''
        });
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addItem(product);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  if (loading) return (
    <div className="pt-32 px-6 max-w-7xl mx-auto min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-wood-200 border-t-wood-950 rounded-full animate-spin"></div>
    </div>
  );
  
  if (!product) return (
    <div className="pt-32 px-6 max-w-7xl mx-auto min-h-screen text-center space-y-6">
      <h1 className="text-4xl font-serif text-wood-950">{t('common.notFound')}</h1>
      <button onClick={() => navigate('/products')} className="text-wood-600 hover:underline">{t('common.back')}</button>
    </div>
  );

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto space-y-12 min-h-screen">
      <SEO 
        title={product.name[currentLang]} 
        description={product.description[currentLang].slice(0, 160)}
        image={product.image_url}
        type="product"
      />
      <motion.button 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-wood-400 hover:text-wood-950 transition-colors uppercase text-[10px] font-bold tracking-widest"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        {t('common.back')}
      </motion.button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
        {/* Image Gallery */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          <div className="aspect-square rounded-[3rem] overflow-hidden bg-wood-100 border border-wood-100 elegant-shadow group">
            <img 
              src={product.image_url} 
              alt={product.name[currentLang]} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <motion.div 
                key={i} 
                whileHover={{ y: -5 }}
                className="aspect-square rounded-2xl overflow-hidden bg-wood-100 cursor-pointer border border-transparent hover:border-wood-600 transition-all"
              >
                <img src={`https://picsum.photos/seed/wood${i+10}/200/200`} alt="Thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Product Info */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-10"
        >
          <div className="space-y-6">
            <div className="flex items-center gap-3 text-wood-400">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="w-3 h-3 fill-wood-400" />)}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">(24 Reviews)</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-serif text-wood-950 leading-tight tracking-tight">{product.name[currentLang]}</h1>
            <div className="flex items-baseline gap-4">
              <p className="text-3xl font-serif text-wood-600">${product.price.toFixed(2)}</p>
              <span className="text-wood-400 line-through text-lg">${(product.price * 1.2).toFixed(2)}</span>
            </div>
          </div>

          <p className="text-wood-700 leading-relaxed text-lg font-light">
            {product.description[currentLang]}
          </p>

          <div className="space-y-8 pt-4">
            <div className="flex items-center gap-4">
              <button 
                onClick={handleAddToCart}
                disabled={added}
                className={`flex-grow py-5 rounded-full font-bold transition-all flex items-center justify-center gap-3 shadow-xl relative overflow-hidden ${added ? 'bg-green-600 text-white' : 'bg-wood-950 text-white hover:bg-wood-800'}`}
              >
                <AnimatePresence mode="wait">
                  {added ? (
                    <motion.span 
                      key="added"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -20, opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      <Check className="w-5 h-5" />
                      {t('common.added')}
                    </motion.span>
                  ) : (
                    <motion.span 
                      key="add"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -20, opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      {t('common.addToCart')}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-wood-100 shadow-sm hover:shadow-md transition-shadow">
                <Truck className="w-5 h-5 text-wood-600" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-wood-900 uppercase tracking-widest">Free Shipping</span>
                  <span className="text-[8px] text-wood-400 uppercase tracking-widest">On orders over $100</span>
                </div>
              </div>
              <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-wood-100 shadow-sm hover:shadow-md transition-shadow">
                <Shield className="w-5 h-5 text-wood-600" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-wood-900 uppercase tracking-widest">2 Year Warranty</span>
                  <span className="text-[8px] text-wood-400 uppercase tracking-widest">Quality guaranteed</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
