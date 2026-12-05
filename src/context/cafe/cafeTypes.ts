import {
  MenuItem,
  CartItem,
  Order,
  OrderStatus,
  CategoryConfig,
} from '@/types/cafe';

export interface CustomerSession {
  name: string;
  tableNumber: string;
}

export type StoreOperatingMode = 'auto' | 'open' | 'closed';

export interface SpecialHoliday {
  date: string; // Format YYYY-MM-DD
  reason: string;
}

export interface StoreStatusInfo {
  isOpen: boolean;
  mode: StoreOperatingMode;
  openTime: string;
  closeTime: string;
  scheduleLabel: string;
  statusLabel: string;
  closedMessage: string;
  holidayReason?: string;
}

export interface PromoVoucher {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrder: number;
  active: boolean;
  description?: string;
  imageUrl?: string;
}

export interface ManualOrderPayload {
  customerName: string;
  tableNumber: string;
  items: CartItem[];
  paymentMethod: 'QRIS' | 'Kasir';
  voucherCode?: string;
}

export interface OrderWithPromo extends Order {
  subtotalPrice?: number;
  discountAmount?: number;
  voucherCode?: string;
}

export interface CafeSettings {
  cafeName: string;
  posTitle: string;
  tagline: string;
  logoUrl: string;
  address?: string;
  whatsapp?: string;
  instagram?: string;
  facilities?: string[];
  heroBanners: string[];
  showHeroText: boolean;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  wifiPassword: string;
  tableCount: number;
  adminPin: string;
  occupiedTables?: string[];
  tableGuests?: Record<string, string>;
  categories: CategoryConfig[];
  cashiers: string[];
  managers: string[];
  activeCashier: string;
  activeManager: string;
  storeMode: StoreOperatingMode;
  openTime: string;
  closeTime: string;
  closedMessage: string;
  weeklyHolidays: number[]; // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
  specialHolidays: SpecialHoliday[];
  vouchers: PromoVoucher[];
}

export interface CafeContextType {
  menus: MenuItem[];
  cart: CartItem[];
  orders: OrderWithPromo[];
  customer: CustomerSession | null;
  settings: CafeSettings;
  storeStatusInfo: StoreStatusInfo;
  isHydrated: boolean;
  isCloudConnected: boolean;
  cafeRatingSummary: {
    averageRating: string;
    totalReviews: number;
  };
  saveCustomerSession: (session: CustomerSession) => Promise<void>;
  clearCustomerSession: () => void;
  addToCart: (item: Omit<CartItem, 'cartId'>) => void;
  removeFromCart: (cartId: string) => void;
  validateVoucher: (
    code: string,
    subtotal: number
  ) => { valid: boolean; voucher?: PromoVoucher; discountAmount: number; message: string };
  placeOrder: (
    paymentMethod: 'QRIS' | 'Kasir',
    voucherCode?: string
  ) => Promise<OrderWithPromo | null>;
  placeManualOrder: (payload: ManualOrderPayload) => Promise<OrderWithPromo | null>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  setTableOccupied: (tableNumber: string, occupied: boolean, guestName?: string) => Promise<void>;
  rateOrder: (orderId: string, rating: number, comment?: string) => Promise<void>;
  createMenu: (data: Omit<MenuItem, 'id' | 'rating' | 'reviewsCount'>) => Promise<void>;
  updateMenu: (id: string, data: Partial<MenuItem>) => Promise<void>;
  deleteMenu: (id: string) => Promise<void>;
  toggleMenuAvailability: (menuId: string) => Promise<void>;
  updateSettings: (newSettings: CafeSettings) => Promise<void>;
  addCategory: (cat: CategoryConfig) => Promise<void>;
  updateCategory: (oldId: string, updated: CategoryConfig) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

export const DEFAULT_CATEGORIES: CategoryConfig[] = [
  { id: 'Coffee', label: 'Coffee', iconName: 'Coffee', colorTheme: 'amber' },
  { id: 'Non-Coffee', label: 'Non-Kopi', iconName: 'CupSoda', colorTheme: 'emerald' },
  { id: 'Snacks', label: 'Snack', iconName: 'Croissant', colorTheme: 'sky' },
  { id: 'Main Course', label: 'Makanan', iconName: 'UtensilsCrossed', colorTheme: 'rose' },
];

export const DEFAULT_VOUCHERS: PromoVoucher[] = [
  {
    id: 'v-welcome',
    code: 'SENJA10',
    discountType: 'percent',
    discountValue: 10,
    minOrder: 30000,
    active: true,
    description: 'Diskon 10% minimal belanja Rp 30.000',
    imageUrl: '',
  },
];

export const DEFAULT_SETTINGS: CafeSettings = {
  cafeName: 'Kopi Senja & Ruang',
  posTitle: 'Kopi Senja POS',
  tagline: 'Specialty Coffee & Artisan Kitchen',
  logoUrl: '',
  address: 'Jl. Raya Cihamerang No. 88, Kec. Kabandungan, Kab. Sukabumi, Jawa Barat 43368',
  whatsapp: '0812-3456-7890',
  instagram: '@caffealamsunda',
  facilities: [
    'Free High-Speed Wi-Fi',
    'Musholla & Toilet Bersih',
    'Area Indoor & Outdoor',
    'Parkir Luas',
  ],
  heroBanners: [],
  showHeroText: true,
  heroBadge: 'Promo Hari Ini • Diskon 15% Pakai QRIS',
  heroTitle: 'Nikmati Kopi Pilihan & Sajian Hangat Langsung ke Mejamu',
  heroSubtitle:
    'Pesan mudah tanpa antre. Pilih varian, atur takaran gula, dan tulis catatan khusus untuk barista kami.',
  wifiPassword: 'kopisenja2026',
  tableCount: 15,
  adminPin: '1234',
  occupiedTables: [],
  tableGuests: {},
  categories: DEFAULT_CATEGORIES,
  cashiers: ['Kasir Utama'],
  managers: ['Manager Operasional'],
  activeCashier: 'Kasir Utama',
  activeManager: 'Manager Operasional',
  storeMode: 'auto',
  openTime: '08:00',
  closeTime: '22:00',
  closedMessage: 'Maaf, pemesanan online sedang tutup. Silakan kembali pada jam operasional kami.',
  weeklyHolidays: [],
  specialHolidays: [],
  vouchers: DEFAULT_VOUCHERS,
};

export const INITIAL_MENU: MenuItem[] = [
  {
    id: 'm1',
    name: 'Kopi Susu Gula Aren Signature',
    description: 'Double ristretto house blend Arabica Gayo, susu segar creamy, dan gula aren organik.',
    price: 24000,
    category: 'Coffee',
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80',
    images: ['https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80'],
    available: true,
    rating: 0,
    reviewsCount: 0,
    prepTime: '5 mnt',
    badge: 'Best Seller',
  },
  {
    id: 'm2',
    name: 'Kyoto Matcha Oat Latte',
    description: 'Ceremonial grade Uji Matcha Jepang dikocok manual dengan susu gandum premium.',
    price: 32000,
    category: 'Non-Coffee',
    image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80',
    images: ['https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80'],
    available: true,
    rating: 0,
    reviewsCount: 0,
    prepTime: '6 mnt',
    badge: 'New',
  },
  {
    id: 'm3',
    name: 'Almond Butter Croissant',
    description: 'French butter croissant 27 lapis dipanggang renyah dengan krim almond panggang.',
    price: 28000,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
    images: ['https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80'],
    available: true,
    rating: 0,
    reviewsCount: 0,
    prepTime: '4 mnt',
    badge: 'Best Seller',
  },
  {
    id: 'm4',
    name: 'Truffle Wagyu Beef Bowl',
    description: 'Irisan daging sapi wagyu tumis saus black truffle, nasi hangat, dan onsen egg.',
    price: 48000,
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80',
    images: ['https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80'],
    available: true,
    rating: 0,
    reviewsCount: 0,
    prepTime: '12 mnt',
    badge: 'Chef Pick',
  },
  {
    id: 'm5',
    name: 'Caramel Macchiato Royale',
    description: 'Espresso lembut dengan vanilla bean syrup, steamed milk, dan saus karamel bakar.',
    price: 29000,
    category: 'Coffee',
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80',
    images: ['https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80'],
    available: true,
    rating: 0,
    reviewsCount: 0,
    prepTime: '5 mnt',
  },
  {
    id: 'm6',
    name: 'Truffle Parmesan Fries',
    description: 'Kentang goreng renyah berbalut minyak truffle putih, keju parmesan parut, dan parsley.',
    price: 25000,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80',
    images: ['https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80'],
    available: true,
    rating: 0,
    reviewsCount: 0,
    prepTime: '8 mnt',
  },
];