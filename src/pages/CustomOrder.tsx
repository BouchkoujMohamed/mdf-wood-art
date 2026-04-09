import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Image as ImageIcon, X, Loader2, CheckCircle2, Info } from 'lucide-react';
import { supabase } from '../services/supabase';
import SEO from '../components/common/SEO';

const SIZES = [
  { id: 'small', label: 'Small (20-30cm)', multiplier: 1 },
  { id: 'medium', label: 'Medium (40-60cm)', multiplier: 1.8 },
  { id: 'large', label: 'Large (70-100cm)', multiplier: 3.5 },
];

const COLORS = [
  { id: 'wood', label: 'Natural Wood', color: '#D2B48C' },
  { id: 'dark', label: 'Dark Walnut', color: '#3E2723' },
  { id: 'custom', label: 'Custom Color', color: 'linear-gradient(45deg, red, blue, green)' },
];

const BASE_PRICE = 25;

export default function CustomOrder() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    customText: '',
    size: 'small',
    color: 'wood',
    quantity: 1,
    notes: ''
  });

  const estimatedPrice = (BASE_PRICE * (SIZES.find(s => s.id === formData.size)?.multiplier || 1) * formData.quantity).toFixed(2);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = '';

      // 1. Upload Image to Supabase Storage
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `custom-orders/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('custom-orders')
          .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('custom-orders')
          .getPublicUrl(filePath);
        
        imageUrl = publicUrl;
      }

      // 2. Save Order to Database
      const { error: dbError } = await supabase
        .from('custom_orders')
        .insert({
          image_url: imageUrl,
          custom_text: formData.customText,
          size: formData.size,
          color: formData.color,
          quantity: parseInt(formData.quantity.toString()),
          customer_name: formData.fullName,
          phone: formData.phone,
          address: formData.address,
          notes: formData.notes,
          status: 'Pending'
        });

      if (dbError) throw dbError;

      setSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error: any) {
      console.error('Error submitting custom order:', error);
      alert('Failed to submit order: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="pt-48 pb-24 px-6 max-w-3xl mx-auto text-center space-y-8 min-h-screen">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto"
        >
          <CheckCircle2 className="w-12 h-12" />
        </motion.div>
        <div className="space-y-4">
          <h1 className="text-4xl font-serif text-wood-950">Request Received!</h1>
          <p className="text-wood-600 text-lg font-light">
            Thank you for your custom order request. We will review your design and contact you via WhatsApp or Phone shortly to confirm details and final pricing.
          </p>
        </div>
        <button 
          onClick={() => window.location.href = '/'}
          className="bg-wood-950 text-white px-10 py-4 rounded-full font-bold hover:bg-wood-800 transition-all shadow-xl uppercase text-[10px] tracking-widest"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto min-h-screen">
      <SEO 
        title="Custom Wood Order | MDF Studio" 
        description="Design your own custom wood decor. Upload your inspiration and get a personalized quote."
      />
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Left Side: Info & Preview */}
        <div className="lg:col-span-5 space-y-10">
          <div className="space-y-4">
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-wood-400">Personalized Decor</span>
            <h1 className="text-5xl font-serif text-wood-950 leading-tight">Bring Your <span className="italic text-wood-600">Vision</span> to Life</h1>
            <p className="text-wood-600 font-light text-lg">
              Upload an image, describe your idea, and we'll craft a unique MDF wood piece just for you.
            </p>
          </div>

          <div className="bg-wood-50 p-8 rounded-[2.5rem] border border-wood-100 space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-wood-950 flex items-center gap-2">
              <Info className="w-4 h-4" />
              How it works
            </h3>
            <ul className="space-y-4 text-sm text-wood-600 font-light">
              <li className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center text-[10px] font-bold text-wood-950 flex-shrink-0">1</span>
                Submit your design and details through this form.
              </li>
              <li className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center text-[10px] font-bold text-wood-950 flex-shrink-0">2</span>
                Our team reviews the complexity and size requirements.
              </li>
              <li className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center text-[10px] font-bold text-wood-950 flex-shrink-0">3</span>
                We contact you to confirm the final price and start production.
              </li>
            </ul>
          </div>

          {/* Dynamic Price Card */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-wood-100 elegant-shadow space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-wood-400">Estimated Starting Price</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-serif text-wood-950">${estimatedPrice}</span>
              <span className="text-wood-400 text-xs uppercase tracking-widest">*Subject to design review</span>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="bg-white p-8 md:p-12 rounded-[3rem] border border-wood-100 elegant-shadow space-y-10">
            {/* Image Upload */}
            <div className="space-y-4">
              <label className="text-[10px] font-bold uppercase tracking-widest text-wood-600">Design Inspiration / Sketch</label>
              <div className="relative group">
                {previewUrl ? (
                  <div className="relative aspect-video rounded-3xl overflow-hidden border-2 border-dashed border-wood-200">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => { setPreviewUrl(null); setImageFile(null); }}
                      className="absolute top-4 right-4 bg-white/90 backdrop-blur p-2 rounded-full text-wood-950 hover:bg-white transition-all shadow-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center aspect-video rounded-3xl border-2 border-dashed border-wood-200 bg-wood-50/50 hover:bg-wood-50 hover:border-wood-400 transition-all cursor-pointer group">
                    <div className="p-4 rounded-2xl bg-white shadow-sm group-hover:scale-110 transition-transform">
                      <Upload className="w-6 h-6 text-wood-600" />
                    </div>
                    <div className="mt-4 text-center">
                      <p className="text-sm font-bold text-wood-950">Click to upload image</p>
                      <p className="text-[10px] text-wood-400 uppercase tracking-widest mt-1">PNG, JPG up to 5MB</p>
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} required />
                  </label>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Custom Text */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-wood-600">Custom Text / Name</label>
                <input 
                  name="customText"
                  value={formData.customText}
                  onChange={handleInputChange}
                  placeholder="e.g. The Smith Family"
                  className="w-full px-6 py-4 bg-wood-50/50 border border-wood-100 rounded-2xl focus:ring-2 focus:ring-wood-500 outline-none transition-all"
                />
              </div>

              {/* Quantity */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-wood-600">Quantity</label>
                <input 
                  type="number"
                  name="quantity"
                  min="1"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  className="w-full px-6 py-4 bg-wood-50/50 border border-wood-100 rounded-2xl focus:ring-2 focus:ring-wood-500 outline-none transition-all"
                />
              </div>

              {/* Size Selection */}
              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase tracking-widest text-wood-600">Size</label>
                <div className="flex flex-wrap gap-3">
                  {SIZES.map(size => (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, size: size.id }))}
                      className={`px-6 py-3 rounded-full text-xs font-bold transition-all ${formData.size === size.id ? 'bg-wood-950 text-white shadow-lg' : 'bg-wood-50 text-wood-600 hover:bg-wood-100'}`}
                    >
                      {size.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase tracking-widest text-wood-600">Finish / Color</label>
                <div className="flex gap-4">
                  {COLORS.map(color => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, color: color.id }))}
                      className={`w-10 h-10 rounded-full border-2 transition-all relative ${formData.color === color.id ? 'border-wood-950 scale-110' : 'border-transparent hover:scale-105'}`}
                      style={{ background: color.color }}
                      title={color.label}
                    >
                      {formData.color === color.id && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Customer Info */}
            <div className="space-y-6 pt-6 border-t border-wood-50">
              <h3 className="text-xs font-bold uppercase tracking-widest text-wood-950">Your Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-wood-600">Full Name</label>
                  <input 
                    required
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="w-full px-6 py-4 bg-wood-50/50 border border-wood-100 rounded-2xl focus:ring-2 focus:ring-wood-500 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-wood-600">Phone Number</label>
                  <input 
                    required
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+212 6XX-XXXXXX"
                    className="w-full px-6 py-4 bg-wood-50/50 border border-wood-100 rounded-2xl focus:ring-2 focus:ring-wood-500 outline-none transition-all"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-wood-600">Full Address</label>
                  <input 
                    required
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-6 py-4 bg-wood-50/50 border border-wood-100 rounded-2xl focus:ring-2 focus:ring-wood-500 outline-none transition-all"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-wood-600">Additional Notes (Optional)</label>
                  <textarea 
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-6 py-4 bg-wood-50/50 border border-wood-100 rounded-2xl focus:ring-2 focus:ring-wood-500 outline-none transition-all resize-none"
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-wood-950 text-white py-6 rounded-full font-bold hover:bg-wood-800 transition-all shadow-2xl uppercase text-[10px] tracking-widest flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting Request...
                </>
              ) : (
                'Submit Custom Order Request'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
