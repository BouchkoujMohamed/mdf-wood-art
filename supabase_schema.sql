-- MDF Wood Decor Store - Supabase Schema

-- 1. Categories Table
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name JSONB NOT NULL, -- Format: { "en": "Wall Decor", "ar": "ديكور حائط", "fr": "Décor mural" }
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Products Table
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name JSONB NOT NULL, -- Format: { "en": "Geometric Mandala", "ar": "ماندالا هندسية", "fr": "Mandala géométrique" }
  description JSONB NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  image_url TEXT NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  stock INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Profiles Table (Extends Supabase Auth)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Orders Table
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE SET NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  shipping_address JSONB,
  payment_method TEXT DEFAULT 'cod',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Order Items Table
CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price_at_time DECIMAL(10, 2) NOT NULL
);

-- RLS (Row Level Security) Policies

-- Profiles: Users can read their own profile, admins can read all
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- Categories: Publicly readable
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories are viewable by everyone." ON categories FOR SELECT USING (true);

-- Products: Publicly readable
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are viewable by everyone." ON products FOR SELECT USING (true);

-- Orders: Users can see their own orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own orders." ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own orders." ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Order Items: Users can see items of their own orders
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own order items." ON order_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM orders 
    WHERE orders.id = order_items.order_id 
    AND orders.user_id = auth.uid()
  )
);

-- Example Data

-- Insert Categories
INSERT INTO categories (name, slug) VALUES 
('{"en": "Wall Decor", "ar": "ديكور حائط", "fr": "Décor mural"}', 'wall-decor'),
('{"en": "Furniture", "ar": "أثاث", "fr": "Meubles"}', 'furniture'),
('{"en": "Clocks", "ar": "ساعات", "fr": "Horloges"}');

-- Insert Products
INSERT INTO products (name, description, price, image_url, category_id, stock) VALUES 
(
  '{"en": "Geometric Mandala", "ar": "ماندالا هندسية", "fr": "Mandala géométrique"}',
  '{"en": "Intricate laser-cut MDF mandala for modern wall decor.", "ar": "ماندالا MDF مقطوعة بالليزر بدقة لديكور الحائط الحديث.", "fr": "Mandala en MDF découpé au laser pour une décoration murale moderne."}',
  89.99,
  'https://images.unsplash.com/photo-1581447100595-3a8135973465?auto=format&fit=crop&q=80',
  (SELECT id FROM categories WHERE slug = 'wall-decor'),
  50
),
(
  '{"en": "Minimalist Shelf", "ar": "رف بسيط", "fr": "Étagère minimaliste"}',
  '{"en": "Sleek MDF floating shelf with natural wood finish.", "ar": "رف عائم MDF أنيق بلمسة خشبية طبيعية.", "fr": "Étagère flottante élégante en MDF avec finition bois naturel."}',
  45.00,
  'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&q=80',
  (SELECT id FROM categories WHERE slug = 'furniture'),
  30
);
