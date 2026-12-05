import {
  MenuItem,
  OrderStatus,
  MenuOptionGroup,
  MenuAddonOption,
} from '@/types/cafe';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  CafeSettings,
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  OrderWithPromo,
  StoreOperatingMode,
} from './cafeTypes';
import {
  parseHeroBanners,
  parseStringList,
  parseCategories,
  parseVouchers,
  parseWeeklyHolidays,
  parseSpecialHolidays,
  parseJsonArray,
  normalizeMenuImages,
  formatOrderDate,
} from './cafeHelpers';

export async function fetchCloudSnapshot(prevSettings: CafeSettings) {
  if (!supabase) return null;

  const [menuRes, orderRes, settingsRes] = await Promise.all([
    supabase.from('menus').select('*').order('created_at', { ascending: true }),
    supabase.from('orders').select('*').order('created_at', { ascending: false }),
    supabase.from('settings').select('*').eq('id', 'default').maybeSingle(),
  ]);

  let menus: MenuItem[] | null = null;
  if (menuRes.data && menuRes.data.length > 0) {
    menus = menuRes.data.map((row) => {
      const gallery = normalizeMenuImages(row.image, row.images);
      return {
        id: row.id,
        name: row.name,
        description: row.description,
        price: row.price,
        category: row.category,
        image: gallery[0] || row.image,
        images: gallery,
        available: row.available,
        rating: 0,
        reviewsCount: 0,
        prepTime: row.prep_time,
        badge: row.badge || undefined,
        optionGroups: parseJsonArray<MenuOptionGroup>(row.option_groups),
        customAddons: parseJsonArray<MenuAddonOption>(row.custom_addons),
      };
    });
  }

  let orders: OrderWithPromo[] | null = null;
  if (orderRes.data) {
    orders = orderRes.data.map((row) => ({
      id: row.id,
      tableNumber: row.table_number,
      customerName: row.customer_name,
      items: row.items,
      totalPrice: row.total_price,
      subtotalPrice: row.subtotal_price ?? undefined,
      discountAmount: row.discount_amount ?? undefined,
      voucherCode: row.voucher_code ?? undefined,
      status: row.status,
      paymentMethod: row.payment_method,
      createdAt: row.created_at_label,
      orderDate: formatOrderDate(row.order_date, row.created_at),
      rating: row.rating ?? undefined,
      reviewComment: row.review_comment ?? undefined,
    }));
  }

  let settings: CafeSettings | null = null;
  if (settingsRes.data) {
    const cashiersList = parseStringList(
      settingsRes.data.cashiers,
      prevSettings.cashiers || DEFAULT_SETTINGS.cashiers
    );
    const managersList = parseStringList(
      settingsRes.data.managers,
      prevSettings.managers || DEFAULT_SETTINGS.managers
    );

    settings = {
      cafeName: settingsRes.data.cafe_name || DEFAULT_SETTINGS.cafeName,
      posTitle: settingsRes.data.pos_title || DEFAULT_SETTINGS.posTitle,
      tagline: settingsRes.data.tagline || DEFAULT_SETTINGS.tagline,
      logoUrl: settingsRes.data.logo_url || '',
      heroBanners: parseHeroBanners(settingsRes.data.hero_banner_url),
      showHeroText:
        typeof settingsRes.data.show_hero_text === 'boolean'
          ? settingsRes.data.show_hero_text
          : prevSettings.showHeroText !== undefined
          ? prevSettings.showHeroText
          : DEFAULT_SETTINGS.showHeroText,
      heroBadge:
        typeof settingsRes.data.hero_badge === 'string'
          ? settingsRes.data.hero_badge
          : prevSettings.heroBadge !== undefined
          ? prevSettings.heroBadge
          : DEFAULT_SETTINGS.heroBadge,
      heroTitle:
        typeof settingsRes.data.hero_title === 'string'
          ? settingsRes.data.hero_title
          : prevSettings.heroTitle !== undefined
          ? prevSettings.heroTitle
          : DEFAULT_SETTINGS.heroTitle,
      heroSubtitle:
        typeof settingsRes.data.hero_subtitle === 'string'
          ? settingsRes.data.hero_subtitle
          : prevSettings.heroSubtitle !== undefined
          ? prevSettings.heroSubtitle
          : DEFAULT_SETTINGS.heroSubtitle,
      wifiPassword: settingsRes.data.wifi_password || DEFAULT_SETTINGS.wifiPassword,
      tableCount: Number(settingsRes.data.table_count) || 15,
      adminPin: settingsRes.data.admin_pin || '1234',
      occupiedTables: Array.isArray(settingsRes.data.occupied_tables)
        ? settingsRes.data.occupied_tables
        : prevSettings.occupiedTables || [],
      tableGuests:
        settingsRes.data.table_guests && typeof settingsRes.data.table_guests === 'object'
          ? settingsRes.data.table_guests
          : prevSettings.tableGuests || {},
      categories: parseCategories(settingsRes.data.categories),
      cashiers: cashiersList,
      managers: managersList,
      activeCashier:
        settingsRes.data.active_cashier ||
        prevSettings.activeCashier ||
        cashiersList[0] ||
        DEFAULT_SETTINGS.activeCashier,
      activeManager:
        settingsRes.data.active_manager ||
        prevSettings.activeManager ||
        managersList[0] ||
        DEFAULT_SETTINGS.activeManager,
      storeMode:
        (settingsRes.data.store_mode as StoreOperatingMode) || prevSettings.storeMode || 'auto',
      openTime: settingsRes.data.open_time || prevSettings.openTime || '08:00',
      closeTime: settingsRes.data.close_time || prevSettings.closeTime || '22:00',
      closedMessage:
        settingsRes.data.closed_message ||
        prevSettings.closedMessage ||
        DEFAULT_SETTINGS.closedMessage,
      weeklyHolidays:
        settingsRes.data.weekly_holidays !== undefined
          ? parseWeeklyHolidays(settingsRes.data.weekly_holidays)
          : prevSettings.weeklyHolidays || [],
      specialHolidays:
        settingsRes.data.special_holidays !== undefined
          ? parseSpecialHolidays(settingsRes.data.special_holidays)
          : prevSettings.specialHolidays || [],
      vouchers:
        settingsRes.data.vouchers !== undefined
          ? parseVouchers(settingsRes.data.vouchers)
          : prevSettings.vouchers || DEFAULT_SETTINGS.vouchers,
    };
  }

  return { menus, orders, settings };
}

export async function upsertSettingsToCloud(newSettings: CafeSettings) {
  if (!isSupabaseConfigured || !supabase) return;

  const basePayload = {
    id: 'default',
    cafe_name: newSettings.cafeName,
    pos_title: newSettings.posTitle,
    tagline: newSettings.tagline,
    logo_url: newSettings.logoUrl || null,
    hero_banner_url:
      newSettings.heroBanners.length > 0 ? JSON.stringify(newSettings.heroBanners) : null,
    wifi_password: newSettings.wifiPassword || 'kopisenja2026',
    table_count: newSettings.tableCount,
    admin_pin: newSettings.adminPin,
    occupied_tables: newSettings.occupiedTables || [],
    table_guests: newSettings.tableGuests || {},
    categories: newSettings.categories || DEFAULT_CATEGORIES,
    cashiers: newSettings.cashiers || DEFAULT_SETTINGS.cashiers,
    managers: newSettings.managers || DEFAULT_SETTINGS.managers,
    active_cashier: newSettings.activeCashier || DEFAULT_SETTINGS.activeCashier,
    active_manager: newSettings.activeManager || DEFAULT_SETTINGS.activeManager,
    store_mode: newSettings.storeMode || 'auto',
    open_time: newSettings.openTime || '08:00',
    close_time: newSettings.closeTime || '22:00',
    closed_message: newSettings.closedMessage || DEFAULT_SETTINGS.closedMessage,
    updated_at: new Date().toISOString(),
  };

  const extendedPayload = {
    ...basePayload,
    weekly_holidays: newSettings.weeklyHolidays || [],
    special_holidays: newSettings.specialHolidays || [],
    vouchers: newSettings.vouchers || [],
  };

  // Simpan lengkap termasuk kolom teks banner
  const { error } = await supabase.from('settings').upsert({
    ...extendedPayload,
    show_hero_text: newSettings.showHeroText,
    hero_badge: newSettings.heroBadge,
    hero_title: newSettings.heroTitle,
    hero_subtitle: newSettings.heroSubtitle,
  });

  if (error) {
    // Fallback jika kolom teks banner belum ditambahkan di Supabase
    const { error: err2 } = await supabase.from('settings').upsert(extendedPayload);
    if (err2) {
      const { error: err3 } = await supabase.from('settings').upsert(basePayload);
      if (err3) {
        await supabase.from('settings').upsert({
          id: 'default',
          cafe_name: newSettings.cafeName,
          pos_title: newSettings.posTitle,
          tagline: newSettings.tagline,
          logo_url: newSettings.logoUrl || null,
          hero_banner_url:
            newSettings.heroBanners.length > 0 ? JSON.stringify(newSettings.heroBanners) : null,
          wifi_password: newSettings.wifiPassword || 'kopisenja2026',
          table_count: newSettings.tableCount,
          admin_pin: newSettings.adminPin,
          updated_at: new Date().toISOString(),
        });
      }
    }
  }
}

export async function insertOrderToCloud(newOrder: OrderWithPromo) {
  if (!isSupabaseConfigured || !supabase) return;

  const baseOrderInsert = {
    id: newOrder.id,
    table_number: newOrder.tableNumber,
    customer_name: newOrder.customerName,
    items: newOrder.items,
    total_price: newOrder.totalPrice,
    status: newOrder.status,
    payment_method: newOrder.paymentMethod,
    created_at_label: newOrder.createdAt,
  };

  const { error } = await supabase.from('orders').insert({
    ...baseOrderInsert,
    order_date: newOrder.orderDate,
    subtotal_price: newOrder.subtotalPrice ?? newOrder.totalPrice,
    discount_amount: newOrder.discountAmount ?? 0,
    voucher_code: newOrder.voucherCode ?? null,
  });

  if (error) {
    await supabase.from('orders').insert(baseOrderInsert);
  }
}

export async function updateOrderStatusInCloud(orderId: string, status: OrderStatus) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('orders').update({ status }).eq('id', orderId);
}

export async function rateOrderInCloud(orderId: string, rating: number, comment?: string) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase
    .from('orders')
    .update({ rating, review_comment: comment?.trim() || null })
    .eq('id', orderId);
}

export async function insertMenuToCloud(newMenu: MenuItem) {
  if (!isSupabaseConfigured || !supabase) return;

  const baseInsert = {
    id: newMenu.id,
    name: newMenu.name,
    description: newMenu.description,
    price: newMenu.price,
    category: newMenu.category,
    image: newMenu.image,
    available: newMenu.available,
    rating: 0,
    reviews_count: 0,
    prep_time: newMenu.prepTime,
    badge: newMenu.badge || null,
  };

  const { error } = await supabase.from('menus').insert({
    ...baseInsert,
    images: newMenu.images || [],
    option_groups: newMenu.optionGroups || [],
    custom_addons: newMenu.customAddons || [],
  });

  if (error) {
    await supabase.from('menus').insert(baseInsert);
  }
}

export async function updateMenuInCloud(
  id: string,
  data: Partial<MenuItem>,
  resolvedTarget?: MenuItem
) {
  if (!isSupabaseConfigured || !supabase) return;

  const basePayload: Record<string, unknown> = {};
  if (data.name !== undefined) basePayload.name = data.name;
  if (data.description !== undefined) basePayload.description = data.description;
  if (data.price !== undefined) basePayload.price = data.price;
  if (data.category !== undefined) basePayload.category = data.category;
  if (resolvedTarget && (data.image !== undefined || data.images !== undefined)) {
    basePayload.image = resolvedTarget.image;
  }
  if (data.available !== undefined) basePayload.available = data.available;
  if (data.prepTime !== undefined) basePayload.prep_time = data.prepTime;
  if (data.badge !== undefined) basePayload.badge = data.badge || null;

  const fullPayload: Record<string, unknown> = { ...basePayload };
  if (resolvedTarget && (data.image !== undefined || data.images !== undefined)) {
    fullPayload.images = resolvedTarget.images || [];
  }
  if (data.optionGroups !== undefined) fullPayload.option_groups = data.optionGroups;
  if (data.customAddons !== undefined) fullPayload.custom_addons = data.customAddons;

  const { error } = await supabase.from('menus').update(fullPayload).eq('id', id);
  if (error) {
    await supabase.from('menus').update(basePayload).eq('id', id);
  }
}

export async function deleteMenuFromCloud(id: string) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('menus').delete().eq('id', id);
}

export async function updateMenuCategoryInCloud(oldId: string, newId: string) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('menus').update({ category: newId }).eq('category', oldId);
}