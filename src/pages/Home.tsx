import { useTranslation } from 'react-i18next';
import { ArrowRight, Star, ShieldCheck, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import SEO from '../components/common/SEO';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="space-y-32 pb-32">
      <SEO 
        title={t('home.seoTitle', 'Home')} 
        description={t('home.seoDesc', 'Discover premium MDF wood decor for your modern home.')}
      />
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=2000" 
            alt="Wooden Interior" 
            className="w-full h-full object-cover brightness-[0.85]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-wood-950/20 via-transparent to-wood-950/40" />
        </div>
        
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-6"
          >
            <span className="text-xs uppercase tracking-[0.4em] text-white/80 font-medium">{t('hero.artisanal')}</span>
            <h1 className="text-6xl md:text-8xl font-serif font-light text-white leading-[1.1] tracking-tight">
              {t('hero.title')}
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto font-light leading-relaxed">
              {t('hero.subtitle')}
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-6"
          >
            <Link 
              to="/products" 
              className="group relative bg-white text-wood-950 px-10 py-5 rounded-full font-medium overflow-hidden transition-all hover:pr-12"
            >
              <span className="relative z-10">{t('hero.cta')}</span>
              <ArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 opacity-0 group-hover:opacity-100 transition-all rtl:rotate-180 rtl:left-4 rtl:right-auto" />
            </Link>
            <Link 
              to="/custom" 
              className="text-white border-b border-white/40 pb-1 text-sm uppercase tracking-widest hover:border-white transition-all"
            >
              {t('hero.custom')}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden elegant-shadow">
            <img 
              src="https://images.unsplash.com/photo-1581428982868-e410dd047a90?auto=format&fit=crop&q=80&w=1000" 
              alt="Crafting process" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="space-y-10">
            <div className="space-y-4">
              <span className="text-xs uppercase tracking-[0.3em] text-wood-600 font-bold">{t('philosophy.subtitle')}</span>
              <h2 className="text-5xl md:text-6xl font-serif text-wood-950 leading-tight">{t('philosophy.title')}</h2>
            </div>
            <p className="text-wood-700 leading-relaxed text-lg font-light">
              {t('philosophy.description')}
            </p>
            <div className="grid grid-cols-2 gap-8 pt-4">
              <div className="space-y-2">
                <h4 className="font-serif text-2xl text-wood-900">{t('philosophy.sustainable')}</h4>
                <p className="text-sm text-wood-600">{t('philosophy.sustainableDesc')}</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-serif text-2xl text-wood-900">{t('philosophy.unique')}</h4>
                <p className="text-sm text-wood-600">{t('philosophy.uniqueDesc')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="bg-wood-100 py-32 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-5xl font-serif text-wood-950">{t('collections.title')}</h2>
            <p className="text-wood-600 max-w-xl mx-auto font-light">{t('collections.subtitle')}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: t('collections.wallDecor'), img: 'https://picsum.photos/seed/mdf-wall/800/1000' },
              { name: t('collections.furniture'), img: 'https://picsum.photos/seed/mdf-shelf/800/1000' },
              { name: t('collections.clocks'), img: 'https://picsum.photos/seed/mdf-clock/800/1000' },
            ].map((cat) => (
              <Link key={cat.name} to="/products" className="group relative aspect-[3/4] rounded-[2rem] overflow-hidden elegant-shadow">
                <img src={cat.img} alt={cat.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-wood-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-8 left-8 rtl:left-auto rtl:right-8 text-white translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <h3 className="text-2xl font-serif">{cat.name}</h3>
                  <span className="text-xs uppercase tracking-widest opacity-80">{t('collections.shop')}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
