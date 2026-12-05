export type Category = string;

export interface CategoryConfig {
  id: string;
  label: string;
  iconName: 'Coffee' | 'CupSoda' | 'Croissant' | 'UtensilsCrossed' | 'Cake' | 'IceCream' | 'Pizza' | 'Sparkles';
  colorTheme: 'amber' | 'emerald' | 'sky' | 'rose' | 'violet' | 'teal';
}

export interface MenuOptionGroup {
  id: string;
  title: string;
  choices: string[];
}

export interface MenuAddonOption {
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  images?: string[];
  available: boolean;
  rating: number;
  reviewsCount: number;
  prepTime: string;
  badge?: 'Best Seller' | 'Chef Pick' | 'New';
  optionGroups?: MenuOptionGroup[];
  customAddons?: MenuAddonOption[];
}

export interface CartItem {
  cartId: string;
  menu: MenuItem;
  qty: number;
  variant?: string;
  sugarOrSize?: string;
  addons: string[];
  addonPrice: number;
  notes?: string;
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed';

export interface Order {
  id: string;
  tableNumber: string;
  customerName: string;
  items: CartItem[];
  totalPrice: number;
  status: OrderStatus;
  paymentMethod: 'QRIS' | 'Kasir';
  createdAt: string;
  orderDate?: string;
  rating?: number;
  reviewComment?: string;
}