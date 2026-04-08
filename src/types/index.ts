export interface MultiLang {
  en: string;
  ar: string;
  fr: string;
}

export interface Category {
  id: string;
  name: MultiLang;
  slug: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: MultiLang;
  description: MultiLang;
  price: number;
  image_url: string;
  category_id: string;
  stock: number;
  created_at: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface UserProfile {
  id: string;
  full_name: string;
  avatar_url?: string;
  role: 'admin' | 'customer';
}
