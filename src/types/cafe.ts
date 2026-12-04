export type Category = 'Coffee' | 'Non-Coffee' | 'Snacks' | 'Main Course';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  available: boolean;
  rating: number;
  reviewsCount: number;
  prepTime: string;
  badge?: 'Best Seller' | 'Chef Pick' | 'New';
}

export interface CartItem {
  cartId: string;
  menu: MenuItem;
  qty: number;
  variant?: string;      // Ice / Hot atau Level Pedas
  sugarOrSize?: string;  // Normal / Less Sugar atau Regular / Large
  addons: string[];      // Extra Shot, Oat Milk, dll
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
  rating?: number;
  reviewComment?: string;
}