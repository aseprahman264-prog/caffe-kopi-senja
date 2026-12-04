'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { MenuItem, CartItem, Order, OrderStatus } from '@/types/cafe';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export interface CustomerSession {
  name: string;
  tableNumber: string;
}

export interface CafeSettings {
  cafeName: string;
  posTitle: string;
  tagline: string;
  logoUrl: string;
  heroBanners: string[];
  wifiPassword: string;
  tableCount: number;
  adminPin: string;
}

export const DEFAULT_SETTINGS: CafeSettings = {
  cafeName: 'Kopi Senja & Ruang',
  posTitle: 'Kopi Senja POS',
  tagline: 'Specialty Coffee & Artisan Kitchen',
  logoUrl: '',
  heroBanners: [],
  wifiPassword: 'kopisenja2026',
  tableCount: 15,
  adminPin: '1234',
};

function parseHeroBanners(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((item): item is string => typeof item === 'string' && item.length > 0);
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
      } catch {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  return [];
}

const INITIAL_MENU: MenuItem[] = [
  {
    id: 'm1',
    name: 'Kopi Susu Gula Aren Signature',
    description: 'Double ristretto house blend Arabica Gayo, susu segar creamy, dan gula aren organik.',
    price: 24000,
    category: 'Coffee',
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80',
    available: true,
    rating: 4.9,
    reviewsCount: 342,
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
    available: true,
    rating: 4.8,
    reviewsCount: 215,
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
    available: true,
    rating: 4.9,
    reviewsCount: 189,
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
    available: true,
    rating: 5.0,
    reviewsCount: 410,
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
    available: true,
    rating: 4.7,
    reviewsCount: 156,
    prepTime: '5 mnt',
  },
  {
    id: 'm6',
    name: 'Truffle Parmesan Fries',
    description: 'Kentang goreng renyah berbalut minyak truffle putih, keju parmesan parut, dan parsley.',
    price: 25000,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80',
    available: true,
    rating: 4.8,
    reviewsCount: 274,
    prepTime: '8 mnt',
  },
];

interface CafeContextType {
  menus: MenuItem[];
  cart: CartItem[];
  orders: Order[];
  customer: CustomerSession | null;
  settings: CafeSettings;
  isHydrated: boolean;
  isCloudConnected: boolean;
  cafeRatingSummary: {
    averageRating: string;
    totalReviews: number;
  };
  saveCustomerSession: (session: CustomerSession) => void;
  clearCustomerSession: () => void;
  addToCart: (item: Omit<CartItem, 'cartId'>) => void;
  removeFromCart: (cartId: string) => void;
  placeOrder: (paymentMethod: 'QRIS' | 'Kasir') => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  rateOrder: (orderId: string, rating: number, comment?: string) => Promise<void>;
  createMenu: (data: Omit<MenuItem, 'id' | 'rating' | 'reviewsCount'>) => Promise<void>;
  updateMenu: (id: string, data: Partial<MenuItem>) => Promise<void>;
  deleteMenu: (id: string) => Promise<void>;
  toggleMenuAvailability: (menuId: string) => Promise<void>;
  updateSettings: (newSettings: CafeSettings) => Promise<void>;
}

const CafeContext = createContext<CafeContextType | undefined>(undefined);

export function CafeProvider({ children }: { children: React.ReactNode }) {
  const [menus, setMenus] = useState<MenuItem[]>(INITIAL_MENU);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const [settings, setSettings] = useState<CafeSettings>(DEFAULT_SETTINGS);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = `${settings.cafeName} | Self-Order & POS`;

    if (settings.logoUrl) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = settings.logoUrl;
    }
  }, [settings.cafeName, settings.logoUrl]);

  const fetchSupabaseData = useCallback(async () => {
    if (!supabase) return;
    const [menuRes, orderRes, settingsRes] = await Promise.all([
      supabase.from('menus').select('*').order('created_at', { ascending: true }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('settings').select('*').eq('id', 'default').maybeSingle(),
    ]);

    if (menuRes.data && menuRes.data.length > 0) {
      setMenus(
        menuRes.data.map((row) => ({
          id: row.id,
          name: row.name,
          description: row.description,
          price: row.price,
          category: row.category,
          image: row.image,
          available: row.available,
          rating: Number(row.rating),
          reviewsCount: row.reviews_count,
          prepTime: row.prep_time,
          badge: row.badge || undefined,
        }))
      );
    }

    if (orderRes.data) {
      setOrders(
        orderRes.data.map((row) => ({
          id: row.id,
          tableNumber: row.table_number,
          customerName: row.customer_name,
          items: row.items,
          totalPrice: row.total_price,
          status: row.status,
          paymentMethod: row.payment_method,
          createdAt: row.created_at_label,
          rating: row.rating ?? undefined,
          reviewComment: row.review_comment ?? undefined,
        }))
      );
    }

    if (settingsRes.data) {
      setSettings({
        cafeName: settingsRes.data.cafe_name || DEFAULT_SETTINGS.cafeName,
        posTitle: settingsRes.data.pos_title || DEFAULT_SETTINGS.posTitle,
        tagline: settingsRes.data.tagline || DEFAULT_SETTINGS.tagline,
        logoUrl: settingsRes.data.logo_url || '',
        heroBanners: parseHeroBanners(settingsRes.data.hero_banner_url),
        wifiPassword: settingsRes.data.wifi_password || DEFAULT_SETTINGS.wifiPassword,
        tableCount: Number(settingsRes.data.table_count) || 15,
        adminPin: settingsRes.data.admin_pin || '1234',
      });
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initializeStore = async () => {
      await Promise.resolve();
      if (!isMounted) return;

      try {
        const savedCart = localStorage.getItem('cafe_cart_v2');
        const savedCustomer = localStorage.getItem('cafe_customer_v2');
        const savedSettings = localStorage.getItem('cafe_settings_v2');

        if (savedCart) setCart(JSON.parse(savedCart));
        if (savedCustomer) setCustomer(JSON.parse(savedCustomer));
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          setSettings({
            ...DEFAULT_SETTINGS,
            ...parsed,
            heroBanners: parseHeroBanners(parsed.heroBanners ?? parsed.heroBannerUrl),
          });
        }
      } catch {
        // Abaikan jika localStorage kosong atau tidak valid
      }

      if (isSupabaseConfigured && supabase) {
        await fetchSupabaseData();
      } else {
        try {
          const savedMenus = localStorage.getItem('cafe_menus_v2');
          const savedOrders = localStorage.getItem('cafe_orders_v2');
          if (savedMenus) setMenus(JSON.parse(savedMenus));
          if (savedOrders) setOrders(JSON.parse(savedOrders));
        } catch {
          // Gunakan state default
        }
      }

      if (isMounted) setIsHydrated(true);
    };

    initializeStore();

    if (isSupabaseConfigured && supabase) {
      const channel = supabase
        .channel('cafe_realtime_sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'menus' }, () => {
          fetchSupabaseData();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
          fetchSupabaseData();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => {
          fetchSupabaseData();
        })
        .subscribe();

      return () => {
        isMounted = false;
        supabase?.removeChannel(channel);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [fetchSupabaseData]);

  const syncLocalMenus = (newMenus: MenuItem[]) => {
    setMenus(newMenus);
    if (!isSupabaseConfigured) {
      localStorage.setItem('cafe_menus_v2', JSON.stringify(newMenus));
    }
  };

  const syncLocalOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    if (!isSupabaseConfigured) {
      localStorage.setItem('cafe_orders_v2', JSON.stringify(newOrders));
    }
  };

  const syncCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('cafe_cart_v2', JSON.stringify(newCart));
  };

  const saveCustomerSession = (session: CustomerSession) => {
    setCustomer(session);
    localStorage.setItem('cafe_customer_v2', JSON.stringify(session));
  };

  const clearCustomerSession = () => {
    setCustomer(null);
    localStorage.removeItem('cafe_customer_v2');
  };

  const addToCart = (item: Omit<CartItem, 'cartId'>) => {
    const newItem: CartItem = { ...item, cartId: Math.random().toString(36).substring(2, 9) };
    syncCart([...cart, newItem]);
  };

  const removeFromCart = (cartId: string) => {
    syncCart(cart.filter((item) => item.cartId !== cartId));
  };

  const placeOrder = async (paymentMethod: 'QRIS' | 'Kasir') => {
    if (!customer || cart.length === 0) return null;
    const totalPrice = cart.reduce((sum, item) => sum + (item.menu.price + item.addonPrice) * item.qty, 0);
    const createdAtLabel = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const newOrder: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      tableNumber: customer.tableNumber,
      customerName: customer.name,
      items: [...cart],
      totalPrice,
      status: 'pending',
      paymentMethod,
      createdAt: createdAtLabel,
    };

    syncLocalOrders([newOrder, ...orders]);
    syncCart([]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('orders').insert({
        id: newOrder.id,
        table_number: newOrder.tableNumber,
        customer_name: newOrder.customerName,
        items: newOrder.items,
        total_price: newOrder.totalPrice,
        status: newOrder.status,
        payment_method: newOrder.paymentMethod,
        created_at_label: newOrder.createdAt,
      });
    }

    return newOrder;
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    syncLocalOrders(updated);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('orders').update({ status }).eq('id', orderId);
    }
  };

  // Simpan rating & ulasan pelanggan + perbarui rata-rata rating menu yang dipesan
  const rateOrder = async (orderId: string, rating: number, comment?: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) return;

    const updatedOrders = orders.map((o) =>
      o.id === orderId ? { ...o, rating, reviewComment: comment?.trim() || undefined } : o
    );
    syncLocalOrders(updatedOrders);

    // Hitung ulang rating menu yang dibeli pada pesanan tersebut
    const orderedMenuIds = new Set(targetOrder.items.map((item) => item.menu.id));
    const updatedMenus = menus.map((menu) => {
      if (!orderedMenuIds.has(menu.id)) return menu;
      const nextCount = (menu.reviewsCount || 0) + 1;
      const nextAvg = Number(
        (((menu.rating * (menu.reviewsCount || 0)) + rating) / nextCount).toFixed(1)
      );
      return {
        ...menu,
        rating: nextAvg,
        reviewsCount: nextCount,
      };
    });
    syncLocalMenus(updatedMenus);

    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('orders')
        .update({
          rating,
          review_comment: comment?.trim() || null,
        })
        .eq('id', orderId);

      for (const menu of updatedMenus) {
        if (orderedMenuIds.has(menu.id)) {
          await supabase
            .from('menus')
            .update({
              rating: menu.rating,
              reviews_count: menu.reviewsCount,
            })
            .eq('id', menu.id);
        }
      }
    }
  };

  // Ringkasan Rating Kafe Real-Time (Gabungan ulasan menu + rating pesanan pelanggan)
  const cafeRatingSummary = useMemo(() => {
    const ratedOrders = orders.filter((o) => typeof o.rating === 'number' && o.rating > 0);
    const menuTotalReviews = menus.reduce((acc, m) => acc + (m.reviewsCount || 0), 0);
    const menuWeightedSum = menus.reduce((acc, m) => acc + m.rating * (m.reviewsCount || 0), 0);

    const orderTotalReviews = ratedOrders.length;
    const orderWeightedSum = ratedOrders.reduce((acc, o) => acc + (o.rating || 0), 0);

    const totalReviews = menuTotalReviews + orderTotalReviews;
    const avg =
      totalReviews > 0
        ? ((menuWeightedSum + orderWeightedSum) / totalReviews).toFixed(1)
        : '4.9';

    return {
      averageRating: avg,
      totalReviews,
    };
  }, [menus, orders]);

  const createMenu = async (data: Omit<MenuItem, 'id' | 'rating' | 'reviewsCount'>) => {
    const newMenu: MenuItem = {
      ...data,
      id: `m-${Date.now()}`,
      rating: 4.9,
      reviewsCount: 1,
    };
    syncLocalMenus([...menus, newMenu]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('menus').insert({
        id: newMenu.id,
        name: newMenu.name,
        description: newMenu.description,
        price: newMenu.price,
        category: newMenu.category,
        image: newMenu.image,
        available: newMenu.available,
        rating: newMenu.rating,
        reviews_count: newMenu.reviewsCount,
        prep_time: newMenu.prepTime,
        badge: newMenu.badge || null,
      });
    }
  };

  const updateMenu = async (id: string, data: Partial<MenuItem>) => {
    const updated = menus.map((m) => (m.id === id ? { ...m, ...data } : m));
    syncLocalMenus(updated);

    if (isSupabaseConfigured && supabase) {
      const dbPayload: Record<string, unknown> = {};
      if (data.name !== undefined) dbPayload.name = data.name;
      if (data.description !== undefined) dbPayload.description = data.description;
      if (data.price !== undefined) dbPayload.price = data.price;
      if (data.category !== undefined) dbPayload.category = data.category;
      if (data.image !== undefined) dbPayload.image = data.image;
      if (data.available !== undefined) dbPayload.available = data.available;
      if (data.prepTime !== undefined) dbPayload.prep_time = data.prepTime;
      if (data.badge !== undefined) dbPayload.badge = data.badge || null;

      await supabase.from('menus').update(dbPayload).eq('id', id);
    }
  };

  const deleteMenu = async (id: string) => {
    const updated = menus.filter((m) => m.id !== id);
    syncLocalMenus(updated);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('menus').delete().eq('id', id);
    }
  };

  const toggleMenuAvailability = async (menuId: string) => {
    const target = menus.find((m) => m.id === menuId);
    if (!target) return;
    await updateMenu(menuId, { available: !target.available });
  };

  const updateSettings = async (newSettings: CafeSettings) => {
    setSettings(newSettings);
    localStorage.setItem('cafe_settings_v2', JSON.stringify(newSettings));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('settings').upsert({
        id: 'default',
        cafe_name: newSettings.cafeName,
        pos_title: newSettings.posTitle,
        tagline: newSettings.tagline,
        logo_url: newSettings.logoUrl || null,
        hero_banner_url: newSettings.heroBanners.length > 0 ? JSON.stringify(newSettings.heroBanners) : null,
        wifi_password: newSettings.wifiPassword || 'kopisenja2026',
        table_count: newSettings.tableCount,
        admin_pin: newSettings.adminPin,
        updated_at: new Date().toISOString(),
      });
    }
  };

  return (
    <CafeContext.Provider
      value={{
        menus,
        cart,
        orders,
        customer,
        settings,
        isHydrated,
        isCloudConnected: isSupabaseConfigured,
        cafeRatingSummary,
        saveCustomerSession,
        clearCustomerSession,
        addToCart,
        removeFromCart,
        placeOrder,
        updateOrderStatus,
        rateOrder,
        createMenu,
        updateMenu,
        deleteMenu,
        toggleMenuAvailability,
        updateSettings,
      }}
    >
      {children}
    </CafeContext.Provider>
  );
}

export const useCafe = () => {
  const context = useContext(CafeContext);
  if (!context) throw new Error('useCafe must be used within CafeProvider');
  return context;
};