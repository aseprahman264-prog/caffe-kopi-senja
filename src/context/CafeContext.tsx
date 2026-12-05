'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { MenuItem, CartItem, OrderStatus, CategoryConfig } from '@/types/cafe';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  CustomerSession,
  StoreOperatingMode,
  SpecialHoliday,
  StoreStatusInfo,
  PromoVoucher,
  ManualOrderPayload,
  OrderWithPromo,
  CafeSettings,
  CafeContextType,
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  INITIAL_MENU,
} from './cafe/cafeTypes';
import {
  checkIsWithinOperatingHours,
  checkTodayHoliday,
  formatLocalIsoDate,
  parseHeroBanners,
  parseStringList,
  parseCategories,
  parseVouchers,
  parseWeeklyHolidays,
  parseSpecialHolidays,
  calculateVoucherDiscount,
  normalizeMenuImages,
  formatOrderDate,
} from './cafe/cafeHelpers';
import {
  fetchCloudSnapshot,
  upsertSettingsToCloud,
  insertOrderToCloud,
  updateOrderStatusInCloud,
  rateOrderInCloud,
  insertMenuToCloud,
  updateMenuInCloud,
  deleteMenuFromCloud,
  updateMenuCategoryInCloud,
} from './cafe/cafeCloudSync';

export type {
  CustomerSession,
  StoreOperatingMode,
  SpecialHoliday,
  StoreStatusInfo,
  PromoVoucher,
  ManualOrderPayload,
  OrderWithPromo,
  CafeSettings,
};
export { DEFAULT_CATEGORIES, DEFAULT_SETTINGS };

const ACTIVE_ORDER_STORAGE_KEY = 'cafe_active_order_id_v2';

const CafeContext = createContext<CafeContextType | undefined>(undefined);

interface ClockSnapshot {
  minutes: number;
  isoDate: string;
  dayIndex: number;
}

export function CafeProvider({ children }: { children: React.ReactNode }) {
  const [rawMenus, setRawMenus] = useState<MenuItem[]>(INITIAL_MENU);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<OrderWithPromo[]>([]);
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const [rawSettings, setRawSettings] = useState<CafeSettings>(DEFAULT_SETTINGS);
  const [isHydrated, setIsHydrated] = useState(false);
  const [clockSnapshot, setClockSnapshot] = useState<ClockSnapshot | null>(null);

  const settingsRef = useRef<CafeSettings>(DEFAULT_SETTINGS);
  useEffect(() => {
    settingsRef.current = rawSettings;
  }, [rawSettings]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockSnapshot({
        minutes: now.getHours() * 60 + now.getMinutes(),
        isoDate: formatLocalIsoDate(now),
        dayIndex: now.getDay(),
      });
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const applyHead = () => {
      const isAdminRoute = window.location.pathname.startsWith('/admin');
      const targetTitle = isAdminRoute
        ? `${rawSettings.posTitle || 'POS Kasir'} | Panel Admin`
        : `${rawSettings.cafeName || 'Kafe'} | Self-Order & POS`;

      if (document.title !== targetTitle) document.title = targetTitle;
      if (rawSettings.logoUrl) {
        let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.head.appendChild(link);
        }
        if (link.href !== rawSettings.logoUrl) link.href = rawSettings.logoUrl;
      }
    };

    applyHead();
    const titleEl = document.querySelector('title');
    let observer: MutationObserver | null = null;
    if (titleEl) {
      observer = new MutationObserver(applyHead);
      observer.observe(titleEl, { childList: true });
    }
    return () => observer?.disconnect();
  }, [rawSettings.cafeName, rawSettings.posTitle, rawSettings.logoUrl]);

  const fetchSupabaseData = useCallback(async () => {
    try {
      const snapshot = await fetchCloudSnapshot(settingsRef.current);
      if (!snapshot) return;
      if (snapshot.menus) setRawMenus(snapshot.menus);
      if (snapshot.orders) setOrders(snapshot.orders);
      if (snapshot.settings) {
        setRawSettings(snapshot.settings);
        settingsRef.current = snapshot.settings;
        localStorage.setItem('cafe_settings_v2', JSON.stringify(snapshot.settings));
        window.dispatchEvent(new Event('cafe-settings-updated'));
      }
    } catch (err) {
      console.error('Gagal memuat data cloud:', err);
    }
  }, []);

  const persistSettings = useCallback(async (newSettings: CafeSettings) => {
    setRawSettings(newSettings);
    settingsRef.current = newSettings;
    localStorage.setItem('cafe_settings_v2', JSON.stringify(newSettings));
    window.dispatchEvent(new Event('cafe-settings-updated'));
    try {
      await upsertSettingsToCloud(newSettings);
    } catch (err) {
      console.error('Gagal menyimpan pengaturan ke cloud:', err);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initializeStore = async () => {
      let loadedCustomer: CustomerSession | null = null;

      try {
        const savedCart = localStorage.getItem('cafe_cart_v2');
        const savedCustomer = localStorage.getItem('cafe_customer_v2');
        const savedSettings = localStorage.getItem('cafe_settings_v2');

        if (savedCart) setCart(JSON.parse(savedCart));
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          const cashiersList = parseStringList(parsed.cashiers, DEFAULT_SETTINGS.cashiers);
          const managersList = parseStringList(parsed.managers, DEFAULT_SETTINGS.managers);
          const hydratedSettings: CafeSettings = {
            ...DEFAULT_SETTINGS,
            ...parsed,
            heroBanners: parseHeroBanners(parsed.heroBanners ?? parsed.heroBannerUrl),
            showHeroText:
              typeof parsed.showHeroText === 'boolean'
                ? parsed.showHeroText
                : DEFAULT_SETTINGS.showHeroText,
            heroBadge:
              typeof parsed.heroBadge === 'string'
                ? parsed.heroBadge
                : DEFAULT_SETTINGS.heroBadge,
            heroTitle:
              typeof parsed.heroTitle === 'string'
                ? parsed.heroTitle
                : DEFAULT_SETTINGS.heroTitle,
            heroSubtitle:
              typeof parsed.heroSubtitle === 'string'
                ? parsed.heroSubtitle
                : DEFAULT_SETTINGS.heroSubtitle,
            occupiedTables: Array.isArray(parsed.occupiedTables) ? parsed.occupiedTables : [],
            tableGuests:
              parsed.tableGuests && typeof parsed.tableGuests === 'object' ? parsed.tableGuests : {},
            categories: parseCategories(parsed.categories),
            cashiers: cashiersList,
            managers: managersList,
            activeCashier: parsed.activeCashier || cashiersList[0] || DEFAULT_SETTINGS.activeCashier,
            activeManager: parsed.activeManager || managersList[0] || DEFAULT_SETTINGS.activeManager,
            storeMode: parsed.storeMode || 'auto',
            openTime: parsed.openTime || '08:00',
            closeTime: parsed.closeTime || '22:00',
            closedMessage: parsed.closedMessage || DEFAULT_SETTINGS.closedMessage,
            weeklyHolidays: parseWeeklyHolidays(parsed.weeklyHolidays),
            specialHolidays: parseSpecialHolidays(parsed.specialHolidays),
            vouchers: parseVouchers(parsed.vouchers),
          };
          setRawSettings(hydratedSettings);
          settingsRef.current = hydratedSettings;
        }
        if (savedCustomer) {
          loadedCustomer = JSON.parse(savedCustomer);
          setCustomer(loadedCustomer);
        }

        const savedMenus = localStorage.getItem('cafe_menus_v2');
        const savedOrders = localStorage.getItem('cafe_orders_v2');
        if (savedMenus) setRawMenus(JSON.parse(savedMenus));
        if (savedOrders) {
          const parsedOrders: OrderWithPromo[] = JSON.parse(savedOrders);
          setOrders(parsedOrders.map((o) => ({ ...o, orderDate: formatOrderDate(o.orderDate) })));
        }
      } catch {
        // Abaikan error parse localStorage
      } finally {
        if (isMounted) setIsHydrated(true);
      }

      if (isSupabaseConfigured && supabase) {
        void fetchSupabaseData();
      }

      if (loadedCustomer && isMounted) {
        const fmtTable = loadedCustomer.tableNumber?.trim().padStart(2, '0');
        if (
          fmtTable &&
          fmtTable !== '00' &&
          loadedCustomer.name &&
          loadedCustomer.name !== 'Mode Preview Admin'
        ) {
          const prev = settingsRef.current;
          const currentOccupied = prev.occupiedTables || [];
          const currentGuests = { ...(prev.tableGuests || {}) };
          if (
            !currentOccupied.includes(fmtTable) ||
            currentGuests[fmtTable] !== loadedCustomer.name
          ) {
            const updated: CafeSettings = {
              ...prev,
              occupiedTables: Array.from(new Set([...currentOccupied, fmtTable])),
              tableGuests: { ...currentGuests, [fmtTable]: loadedCustomer.name.trim() },
            };
            void persistSettings(updated);
          }
        }
      }
    };

    void initializeStore();

    if (isSupabaseConfigured && supabase) {
      const channel = supabase
        .channel('cafe_realtime_sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'menus' }, fetchSupabaseData)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, fetchSupabaseData)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, fetchSupabaseData)
        .subscribe();

      return () => {
        isMounted = false;
        supabase?.removeChannel(channel);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [fetchSupabaseData, persistSettings]);

  const settings = useMemo<CafeSettings>(() => {
    const baseCategories =
      rawSettings.categories && rawSettings.categories.length > 0
        ? [...rawSettings.categories]
        : [...DEFAULT_CATEGORIES];

    const existingIds = new Set(baseCategories.map((c) => c.id.toLowerCase()));
    rawMenus.forEach((m) => {
      const cat = m.category?.trim();
      if (cat && !existingIds.has(cat.toLowerCase())) {
        existingIds.add(cat.toLowerCase());
        baseCategories.push({ id: cat, label: cat, iconName: 'Sparkles', colorTheme: 'violet' });
      }
    });

    return { ...rawSettings, categories: baseCategories };
  }, [rawSettings, rawMenus]);

  const storeStatusInfo = useMemo<StoreStatusInfo>(() => {
    const mode: StoreOperatingMode = settings.storeMode || 'auto';
    const openTime = settings.openTime || '08:00';
    const closeTime = settings.closeTime || '22:00';
    const closedMessage = settings.closedMessage || DEFAULT_SETTINGS.closedMessage;

    const holidayCheck = checkTodayHoliday(
      settings.weeklyHolidays || [],
      settings.specialHolidays || [],
      clockSnapshot
        ? { isoDate: clockSnapshot.isoDate, dayIndex: clockSnapshot.dayIndex }
        : null
    );

    const isOpen =
      mode === 'open'
        ? true
        : mode === 'closed'
        ? false
        : holidayCheck.isHoliday
        ? false
        : checkIsWithinOperatingHours(
            openTime,
            closeTime,
            clockSnapshot ? clockSnapshot.minutes : null
          );

    const activeHolidayReason =
      mode === 'auto' && holidayCheck.isHoliday ? holidayCheck.reason : undefined;

    return {
      isOpen,
      mode,
      openTime,
      closeTime,
      scheduleLabel: `${openTime} – ${closeTime} WIB`,
      statusLabel: activeHolidayReason
        ? 'Kafe Libur'
        : isOpen
        ? 'Buka Sekarang'
        : 'Toko Tutup',
      closedMessage: activeHolidayReason
        ? `${activeHolidayReason}. ${closedMessage}`
        : closedMessage,
      holidayReason: activeHolidayReason,
    };
  }, [
    settings.storeMode,
    settings.openTime,
    settings.closeTime,
    settings.closedMessage,
    settings.weeklyHolidays,
    settings.specialHolidays,
    clockSnapshot,
  ]);

  const menus = useMemo(() => {
    const statsMap: Record<string, { totalStars: number; count: number }> = {};
    orders.forEach((order) => {
      if (typeof order.rating === 'number' && order.rating > 0) {
        new Set(order.items.map((i) => i.menu.id)).forEach((menuId) => {
          if (!statsMap[menuId]) statsMap[menuId] = { totalStars: 0, count: 0 };
          statsMap[menuId].totalStars += order.rating!;
          statsMap[menuId].count += 1;
        });
      }
    });

    return rawMenus.map((menu) => {
      const stat = statsMap[menu.id];
      const gallery = normalizeMenuImages(menu.image, menu.images);
      return {
        ...menu,
        image: gallery[0] || menu.image,
        images: gallery,
        rating: stat && stat.count > 0 ? Number((stat.totalStars / stat.count).toFixed(1)) : 0,
        reviewsCount: stat ? stat.count : 0,
      };
    });
  }, [rawMenus, orders]);

  const cafeRatingSummary = useMemo(() => {
    const ratedOrders = orders.filter((o) => typeof o.rating === 'number' && o.rating > 0);
    if (ratedOrders.length === 0) return { averageRating: '5.0', totalReviews: 0 };
    const sum = ratedOrders.reduce((acc, o) => acc + (o.rating || 0), 0);
    return { averageRating: (sum / ratedOrders.length).toFixed(1), totalReviews: ratedOrders.length };
  }, [orders]);

  const syncLocalMenus = (newMenus: MenuItem[]) => {
    setRawMenus(newMenus);
    localStorage.setItem('cafe_menus_v2', JSON.stringify(newMenus));
  };

  const syncLocalOrders = (newOrders: OrderWithPromo[]) => {
    setOrders(newOrders);
    if (!isSupabaseConfigured) localStorage.setItem('cafe_orders_v2', JSON.stringify(newOrders));
  };

  const syncCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('cafe_cart_v2', JSON.stringify(newCart));
  };

  const setTableOccupied = async (tableNumber: string, occupied: boolean, guestName?: string) => {
    const clean = tableNumber.trim().toUpperCase();
    if (!clean || clean === '00' || clean === 'TAKEAWAY') return;
    const formatted = clean.padStart(2, '0');

    const currentOccupied = settings.occupiedTables || [];
    const currentGuests = { ...(settings.tableGuests || {}) };
    const nextOccupied = occupied
      ? Array.from(new Set([...currentOccupied, formatted]))
      : currentOccupied.filter((t) => t !== formatted);

    if (occupied && guestName?.trim()) currentGuests[formatted] = guestName.trim();
    if (!occupied) delete currentGuests[formatted];

    await persistSettings({ ...settings, occupiedTables: nextOccupied, tableGuests: currentGuests });
  };

  const saveCustomerSession = async (session: CustomerSession) => {
    const formattedTable = session.tableNumber.trim().padStart(2, '0');
    const cleanSession = { name: session.name.trim(), tableNumber: formattedTable };

    const isSameSession =
      customer &&
      customer.name.trim().toLowerCase() === cleanSession.name.toLowerCase() &&
      customer.tableNumber === cleanSession.tableNumber;

    setCustomer(cleanSession);
    localStorage.setItem('cafe_customer_v2', JSON.stringify(cleanSession));

    if (!isSameSession) {
      localStorage.removeItem(ACTIVE_ORDER_STORAGE_KEY);
      syncCart([]);
    }

    if (formattedTable !== '00' && cleanSession.name !== 'Mode Preview Admin') {
      await setTableOccupied(formattedTable, true, cleanSession.name);
    }
  };

  const clearCustomerSession = () => {
    setCustomer(null);
    localStorage.removeItem('cafe_customer_v2');
    localStorage.removeItem(ACTIVE_ORDER_STORAGE_KEY);
  };

  const addToCart = (item: Omit<CartItem, 'cartId'>) => {
    syncCart([...cart, { ...item, cartId: Math.random().toString(36).substring(2, 9) }]);
  };

  const removeFromCart = (cartId: string) => {
    syncCart(cart.filter((item) => item.cartId !== cartId));
  };

  const validateVoucher = useCallback(
    (code: string, subtotal: number) => {
      return calculateVoucherDiscount(settings.vouchers || [], code, subtotal);
    },
    [settings.vouchers]
  );

  const addCategory = async (cat: CategoryConfig) => {
    const existing = settings.categories || DEFAULT_CATEGORIES;
    if (existing.some((c) => c.id.toLowerCase() === cat.id.toLowerCase())) return;
    await persistSettings({ ...settings, categories: [...existing, cat] });
  };

  const updateCategory = async (oldId: string, updated: CategoryConfig) => {
    const existing = settings.categories || DEFAULT_CATEGORIES;
    await persistSettings({
      ...settings,
      categories: existing.map((c) => (c.id === oldId ? updated : c)),
    });
    if (oldId !== updated.id) {
      syncLocalMenus(rawMenus.map((m) => (m.category === oldId ? { ...m, category: updated.id } : m)));
      await updateMenuCategoryInCloud(oldId, updated.id);
    }
  };

  const deleteCategory = async (id: string) => {
    const existing = settings.categories || DEFAULT_CATEGORIES;
    await persistSettings({ ...settings, categories: existing.filter((c) => c.id !== id) });
  };

  const placeOrder = async (paymentMethod: 'QRIS' | 'Kasir', voucherCode?: string) => {
    if (!customer || cart.length === 0) return null;
    const subtotalPrice = cart.reduce(
      (sum, item) => sum + (item.menu.price + item.addonPrice) * item.qty,
      0
    );
    const promoResult = calculateVoucherDiscount(
      settings.vouchers || [],
      voucherCode,
      subtotalPrice
    );
    const discountAmount = promoResult.valid ? promoResult.discountAmount : 0;
    const totalPrice = Math.max(0, subtotalPrice - discountAmount);

    const now = new Date();
    const tableNum = customer.tableNumber.padStart(2, '0');
    const newOrder: OrderWithPromo = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      tableNumber: tableNum,
      customerName: customer.name,
      items: [...cart],
      subtotalPrice,
      discountAmount,
      voucherCode: promoResult.valid ? promoResult.voucher?.code : undefined,
      totalPrice,
      status: 'pending',
      paymentMethod,
      createdAt: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      orderDate: now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    localStorage.setItem(ACTIVE_ORDER_STORAGE_KEY, newOrder.id);

    syncLocalOrders([newOrder, ...orders]);
    syncCart([]);
    await setTableOccupied(tableNum, true, customer.name);
    await insertOrderToCloud(newOrder);
    return newOrder;
  };

  const placeManualOrder = async (payload: ManualOrderPayload) => {
    if (payload.items.length === 0) return null;
    const subtotalPrice = payload.items.reduce(
      (sum, item) => sum + (item.menu.price + item.addonPrice) * item.qty,
      0
    );
    const promoResult = calculateVoucherDiscount(
      settings.vouchers || [],
      payload.voucherCode,
      subtotalPrice
    );
    const discountAmount = promoResult.valid ? promoResult.discountAmount : 0;
    const totalPrice = Math.max(0, subtotalPrice - discountAmount);

    const now = new Date();
    const cleanTable =
      payload.tableNumber.trim().toUpperCase() === 'TAKEAWAY'
        ? 'TAKEAWAY'
        : payload.tableNumber.trim().padStart(2, '0');

    const newOrder: OrderWithPromo = {
      id: `POS-${Math.floor(1000 + Math.random() * 9000)}`,
      tableNumber: cleanTable,
      customerName: payload.customerName.trim() || 'Pelanggan Kasir',
      items: [...payload.items],
      subtotalPrice,
      discountAmount,
      voucherCode: promoResult.valid ? promoResult.voucher?.code : undefined,
      totalPrice,
      status: 'pending',
      paymentMethod: payload.paymentMethod,
      createdAt: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      orderDate: now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    syncLocalOrders([newOrder, ...orders]);
    if (cleanTable !== 'TAKEAWAY') {
      await setTableOccupied(cleanTable, true, newOrder.customerName);
    }
    await insertOrderToCloud(newOrder);
    return newOrder;
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    syncLocalOrders(orders.map((o) => (o.id === orderId ? { ...o, status } : o)));
    await updateOrderStatusInCloud(orderId, status);
    if (targetOrder && targetOrder.tableNumber !== 'TAKEAWAY') {
      await setTableOccupied(targetOrder.tableNumber, true, targetOrder.customerName);
    }
  };

  const rateOrder = async (orderId: string, rating: number, comment?: string) => {
    syncLocalOrders(
      orders.map((o) =>
        o.id === orderId ? { ...o, rating, reviewComment: comment?.trim() || undefined } : o
      )
    );
    await rateOrderInCloud(orderId, rating, comment);
  };

  const createMenu = async (data: Omit<MenuItem, 'id' | 'rating' | 'reviewsCount'>) => {
    const gallery = normalizeMenuImages(data.image, data.images);
    const newMenu: MenuItem = {
      ...data,
      image: gallery[0] || data.image,
      images: gallery,
      id: `m-${Date.now()}`,
      rating: 0,
      reviewsCount: 0,
    };
    syncLocalMenus([...rawMenus, newMenu]);
    await insertMenuToCloud(newMenu);
  };

  const updateMenu = async (id: string, data: Partial<MenuItem>) => {
    const updated = rawMenus.map((m) => {
      if (m.id !== id) return m;
      const merged = { ...m, ...data };
      if (data.images !== undefined || data.image !== undefined) {
        const gallery = normalizeMenuImages(merged.image, merged.images);
        merged.image = gallery[0] || merged.image;
        merged.images = gallery;
      }
      return merged;
    });
    syncLocalMenus(updated);
    await updateMenuInCloud(id, data, updated.find((m) => m.id === id));
  };

  const deleteMenu = async (id: string) => {
    syncLocalMenus(rawMenus.filter((m) => m.id !== id));
    await deleteMenuFromCloud(id);
  };

  const toggleMenuAvailability = async (menuId: string) => {
    const target = rawMenus.find((m) => m.id === menuId);
    if (target) await updateMenu(menuId, { available: !target.available });
  };

  return (
    <CafeContext.Provider
      value={{
        menus,
        cart,
        orders,
        customer,
        settings,
        storeStatusInfo,
        isHydrated,
        isCloudConnected: isSupabaseConfigured,
        cafeRatingSummary,
        saveCustomerSession,
        clearCustomerSession,
        addToCart,
        removeFromCart,
        validateVoucher,
        placeOrder,
        placeManualOrder,
        updateOrderStatus,
        setTableOccupied,
        rateOrder,
        createMenu,
        updateMenu,
        deleteMenu,
        toggleMenuAvailability,
        updateSettings: persistSettings,
        addCategory,
        updateCategory,
        deleteCategory,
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