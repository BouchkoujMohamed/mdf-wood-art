import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Upload, 
  X, 
  Loader2, 
  Save,
  Image as ImageIcon,
  CheckCircle2
} from 'lucide-react';
import { supabase } from '../../services/supabase';
import { Category } from '../../types';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);
  const [categories, setCategories] = useState<Category[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name_en: '',
    name_fr: '',
    name_ar: '',
    description_en: '',
    description_fr: '',
    description_ar: '',
    price: '',
    stock: '',
    category_id: '',
    image_url: ''
  });

  useEffect(() => {
    fetchCategories();
    if (id) fetchProduct();
  }, [id]);

  async function fetchCategories() {
    const { data } = await supabase.from('categories').select('*');
    if (data) setCategories(data);
  }

  async function fetchProduct() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (data && !error) {
      setFormData({
        name_en: data.name.en || '',
        name_fr: data.name.fr || '',
        name_ar: data.name.ar || '',
        description_en: data.description.en || '',
        description_fr: data.description.fr || '',
        description_ar: data.description.ar || '',
        price: data.price.toString(),
        stock: data.stock.toString(),
        category_id: data.category_id || '',
        image_url: data.image_url || ''
      });
      setImagePreview(data.image_url);
    }
    setFetching(false);
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalImageUrl = formData.image_url;

      // 1. Upload Image if changed
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `products/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('products')
          .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('products')
          .getPublicUrl(filePath);
        
        finalImageUrl = publicUrl;
      }

      // 2. Save Product
      const productData = {
        name: {
          en: formData.name_en,
          fr: formData.name_fr,
          ar: formData.name_ar
        },
        description: {
          en: formData.description_en,
          fr: formData.description_fr,
          ar: formData.description_ar
        },
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        category_id: formData.category_id || null,
        image_url: finalImageUrl
      };

      if (id) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('products')
          .insert([productData]);
        if (error) throw error;
      }

      // Show success and navigate
      alert(id ? 'Product updated successfully!' : 'Product published successfully!');
      navigate('/admin/products');
    } catch (error: any) {
      console.error('Error saving product:', error);
      alert(error.message || 'Error saving product. Make sure the "products" storage bucket exists.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-wood-600" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link 
            to="/admin/products"
            className="p-3 bg-white border border-stone-200 rounded-2xl text-stone-400 hover:text-wood-950 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-serif text-wood-950">{id ? 'Edit Product' : 'Add New Product'}</h1>
            <p className="text-sm text-stone-500">Fill in the details below to {id ? 'update' : 'create'} a product.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Main Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-stone-100 shadow-sm space-y-8">
            <h2 className="text-xl font-serif text-wood-950 border-b border-stone-50 pb-4">General Information</h2>
            
            {/* Names */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">Product Name (EN)</label>
                <input 
                  required
                  name="name_en"
                  value={formData.name_en}
                  onChange={handleInputChange}
                  type="text" 
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">Product Name (FR)</label>
                <input 
                  required
                  name="name_fr"
                  value={formData.name_fr}
                  onChange={handleInputChange}
                  type="text" 
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">Product Name (AR)</label>
                <input 
                  required
                  name="name_ar"
                  value={formData.name_ar}
                  onChange={handleInputChange}
                  type="text" 
                  dir="rtl"
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                />
              </div>
            </div>

            {/* Descriptions */}
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">Description (EN)</label>
                <textarea 
                  required
                  name="description_en"
                  value={formData.description_en}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all resize-none" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">Description (FR)</label>
                <textarea 
                  required
                  name="description_fr"
                  value={formData.description_fr}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all resize-none" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">Description (AR)</label>
                <textarea 
                  required
                  name="description_ar"
                  value={formData.description_ar}
                  onChange={handleInputChange}
                  rows={4}
                  dir="rtl"
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all resize-none" 
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-stone-100 shadow-sm space-y-8">
            <h2 className="text-xl font-serif text-wood-950 border-b border-stone-50 pb-4">Pricing & Inventory</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">Price ($)</label>
                <input 
                  required
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  type="number" 
                  step="0.01"
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">Stock Quantity</label>
                <input 
                  required
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  type="number" 
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all" 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Media & Category */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-stone-100 shadow-sm space-y-8">
            <h2 className="text-xl font-serif text-wood-950 border-b border-stone-50 pb-4">Product Media</h2>
            <div className="space-y-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square bg-stone-50 border-2 border-dashed border-stone-200 rounded-3xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-wood-500 hover:bg-wood-50/30 transition-all overflow-hidden relative group"
              >
                {imagePreview ? (
                  <>
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <p className="text-white text-xs font-bold uppercase tracking-widest">Change Image</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-4 bg-white rounded-2xl shadow-sm text-stone-400">
                      <Upload className="w-8 h-8" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-wood-950">Click to upload</p>
                      <p className="text-[10px] text-stone-400 uppercase tracking-widest mt-1">PNG, JPG up to 5MB</p>
                    </div>
                  </>
                )}
              </div>
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*"
                onChange={handleImageChange}
                className="hidden" 
              />
              {imagePreview && (
                <button 
                  type="button"
                  onClick={() => { setImageFile(null); setImagePreview(null); setFormData(p => ({ ...p, image_url: '' })); }}
                  className="w-full py-3 text-red-500 text-xs font-bold uppercase tracking-widest hover:bg-red-50 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" /> Remove Image
                </button>
              )}
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-stone-100 shadow-sm space-y-8">
            <h2 className="text-xl font-serif text-wood-950 border-b border-stone-50 pb-4">Organization</h2>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-wood-600">Category</label>
              <select 
                name="category_id"
                value={formData.category_id}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-wood-500 outline-none transition-all appearance-none"
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name.en}</option>
                ))}
              </select>
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-wood-950 text-white py-5 rounded-[2rem] font-bold hover:bg-wood-800 transition-all shadow-xl flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                {id ? 'Update Product' : 'Publish Product'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
