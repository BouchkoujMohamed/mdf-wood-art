import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-wood-950 text-wood-300 py-24 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
        <div className="space-y-6">
          <h3 className="text-white text-2xl font-serif font-medium tracking-tight">
            MDF<span className="italic font-light text-wood-400">Studio</span>
          </h3>
          <p className="text-sm leading-relaxed font-light">
            Crafting premium MDF wood decor for modern spaces. Quality, elegance, and sustainability in every piece.
          </p>
        </div>
        
        <div>
          <h4 className="text-white font-serif text-lg mb-8">Collections</h4>
          <ul className="space-y-4 text-sm font-light">
            <li><Link to="/products" className="hover:text-white transition-colors">Wall Decor</Link></li>
            <li><Link to="/products" className="hover:text-white transition-colors">Furniture</Link></li>
            <li><Link to="/products" className="hover:text-white transition-colors">Custom Pieces</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-serif text-lg mb-8">Support</h4>
          <ul className="space-y-4 text-sm font-light">
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link to="/shipping" className="hover:text-white transition-colors">Shipping Info</Link></li>
            <li><Link to="/returns" className="hover:text-white transition-colors">Returns</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-serif text-lg mb-8">Newsletter</h4>
          <p className="text-sm mb-6 font-light">Subscribe to get special offers and first look at new arrivals.</p>
          <div className="flex border-b border-wood-800 pb-2">
            <input 
              type="email" 
              placeholder="Email address" 
              className="bg-transparent border-none px-0 py-2 text-sm w-full focus:ring-0 text-white placeholder:text-wood-600"
            />
            <button className="text-white text-xs font-bold uppercase tracking-widest hover:text-wood-400 transition-colors">
              Join
            </button>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto mt-24 pt-8 border-t border-wood-900 text-[10px] uppercase tracking-[0.2em] flex flex-col md:flex-row justify-between items-center gap-4">
        <p>© 2026 MDF Decor Studio. All rights reserved.</p>
        <div className="flex space-x-8">
          <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
