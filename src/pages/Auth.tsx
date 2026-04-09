import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { Mail, Lock, User, ArrowRight, Github } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Auth() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, loading: authLoading, isAdmin } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect if already logged in
  useEffect(() => {
    if (user && !authLoading && profile) {
      if (isAdmin) {
        navigate('/admin', { replace: true });
      } else {
        const from = (location.state as any)?.from?.pathname || '/';
        navigate(from, { replace: true });
      }
    }
  }, [user, isAdmin, authLoading, profile, navigate, location]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;

        // Fetch profile immediately to redirect faster
        if (data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', data.user.id)
            .maybeSingle();

          if (profile?.role === 'admin') {
            navigate('/admin', { replace: true });
            return;
          } else {
            navigate('/', { replace: true });
            return;
          }
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName }
          }
        });
        if (error) throw error;
        
        // Ila kan email confirmation OFF, Supabase ghadi y-sift session direct
        if (data.session) {
          navigate('/', { replace: true });
        } else {
          // Ila kan ba9i ON (fallback)
          setError("Account created! Please sign in.");
          setIsLogin(true);
        }
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md space-y-10 bg-white p-12 rounded-[2.5rem] border border-wood-100 shadow-2xl">
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-serif text-wood-950 tracking-tight">
            {isLogin ? t('common.welcomeBack') : t('common.createAccount')}
          </h1>
          <p className="text-wood-500 text-sm font-light">
            {isLogin ? t('common.authSubtitleLogin') : t('common.authSubtitleSignup')}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-6">
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-wood-600 uppercase tracking-widest">{t('common.fullName')}</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-wood-300" />
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe" 
                  className="w-full pl-12 pr-4 py-4 bg-wood-50 border border-wood-100 rounded-2xl text-sm focus:ring-2 focus:ring-wood-500 outline-none transition-all"
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-wood-600 uppercase tracking-widest">{t('common.email')}</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-wood-300" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com" 
                className="w-full pl-12 pr-4 py-4 bg-wood-50 border border-wood-100 rounded-2xl text-sm focus:ring-2 focus:ring-wood-500 outline-none transition-all"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-wood-600 uppercase tracking-widest">{t('common.password')}</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-wood-300" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                className="w-full pl-12 pr-4 py-4 bg-wood-50 border border-wood-100 rounded-2xl text-sm focus:ring-2 focus:ring-wood-500 outline-none transition-all"
                required
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-wood-950 text-white py-5 rounded-full font-bold hover:bg-wood-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl"
          >
            {loading ? t('common.loading') : (isLogin ? t('common.signIn') : t('common.signUp'))}
            {!loading && <ArrowRight className="w-5 h-5 rtl:rotate-180" />}
          </button>
        </form>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-stone-100"></div></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-stone-400">{t('common.orContinueWith')}</span></div>
        </div>

        <button className="w-full border border-stone-200 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium hover:bg-stone-50 transition-colors">
          <Github className="w-5 h-5" />
          GitHub
        </button>

        <p className="text-center text-sm text-stone-500">
          {isLogin ? t('common.noAccount') : t('common.hasAccount')}{' '}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-amber-700 font-bold hover:underline"
          >
            {isLogin ? t('common.signUp') : t('common.signIn')}
          </button>
        </p>
      </div>
    </div>
  );
}
