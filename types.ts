export enum ProductCategory {
  SUNGLASSES = 'sunglasses',
  READING_GLASSES = 'reading_glasses',
  HAT = 'hat',
  EARRING = 'earring',
  NOSE_RING = 'nose_ring'
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  image: string;
  modelUrl: string;
  rating: number;
  reviews: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  _id: string;
  items: { product: Product; quantity: number }[];
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  wishlist: string[]; // Array of product IDs for lightweight state
}

export interface UserState {
  isAuthenticated: boolean;
  token: string | null;
  user: User | null;
  detailedWishlist: Product[]; // Populated products for profile view
  orders: Order[];
  loading: boolean;
  error: string | null;
}