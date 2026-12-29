import {
  AdminOrder,
  NewsletterSubscriber,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types';
import { FREE_SHIPPING_THRESHOLD_EUR, STANDARD_SHIPPING_EUR, validateEmail } from './store';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  heroEyebrow: 'Cyprus · European Leather Fashion',
  heroTitle: 'Built to be timeless.',
  heroSubtitle:
    'Genuine full-grain leather jackets tailored with architectural restraint at our Limassol atelier. Crafted to soften, patina, and endure beyond seasons.',
  seasonNote: 'Autumn / Winter Edition · Small-Batch Leather',
  collectionIntro: '',
  freeShippingThresholdEur: FREE_SHIPPING_THRESHOLD_EUR,
  standardShippingEur: STANDARD_SHIPPING_EUR,
  conciergeEmail: 'concierge@velmont.eu',
  atelierAddressLine1: '24 Gladstonos Street, Old Town',
  atelierAddressLine2: 'Limassol 3041, Cyprus',
};

export const ORDER_STATUS_LIST: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

export function slugifyProductId(name: string): string {
  const cleaned = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `velmont-piece-${Date.now().toString(36)}`;
}

export function generateNextSku(
  products: Product[],
  category: 'men' | 'women'
): string {
  const prefix = category === 'men' ? 'VM-M' : 'VM-W';
  const maxNum = products.reduce((max, p) => {
    const match = p.sku.match(new RegExp(`^${prefix}(\\d+)$`, 'i'));
    if (!match) return max;
    const n = Number.parseInt(match[1], 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  return `${prefix}${String(maxNum + 1).padStart(2, '0')}`;
}

export interface ProductValidationErrors {
  name?: string;
  sku?: string;
  subtitle?: string;
  priceEur?: string;
  leatherType?: string;
  image?: string;
  sizes?: string;
  colorways?: string;
}

export function validateProductDraft(product: Product): ProductValidationErrors {
  const errors: ProductValidationErrors = {};
  if (product.name.trim().length < 2) {
    errors.name = 'Enter a product name (at least 2 characters).';
  }
  if (product.sku.trim().length < 2) {
    errors.sku = 'Enter a unique SKU code (e.g. VM-M10).';
  }
  if (product.subtitle.trim().length < 3) {
    errors.subtitle = 'Enter a short editorial subtitle.';
  }
  if (!Number.isFinite(product.priceEur) || product.priceEur < 50) {
    errors.priceEur = 'Enter a valid EUR price (€50 or more).';
  }
  if (product.leatherType.trim().length < 2) {
    errors.leatherType = 'Specify the leather hide type.';
  }
  if (product.image.trim().length < 4) {
    errors.image = 'Upload a studio photo or enter an image URL.';
  }
  if (!product.sizes || product.sizes.length === 0) {
    errors.sizes = 'Select at least one European size.';
  }
  if (!product.colorways || product.colorways.length === 0) {
    errors.colorways = 'Add at least one leather shade.';
  }
  return errors;
}

export function normalizeProductRanks(products: Product[]): Product[] {
  return [...products]
    .sort((a, b) => a.featuredRank - b.featuredRank)
    .map((product, index) => ({ ...product, featuredRank: index + 1 }));
}

export function upsertProduct(
  products: Product[],
  draft: Product,
  isNew: boolean
): Product[] {
  const sanitized: Product = {
    ...draft,
    id: draft.id.trim() || slugifyProductId(draft.name),
    sku: draft.sku.trim().toUpperCase(),
    name: draft.name.trim(),
    subtitle: draft.subtitle.trim(),
    leatherType: draft.leatherType.trim(),
    priceEur: Math.round(draft.priceEur),
    image: draft.image.trim(),
    imageAlt: draft.imageAlt.trim() || `${draft.name.trim()} — VELMONT leather outerwear`,
    description: draft.description.trim(),
    editorialNote: draft.editorialNote.trim(),
    fitNotes: draft.fitNotes.trim(),
    specs: draft.specs.filter((s) => s.label.trim() && s.value.trim()),
    care: draft.care.map((c) => c.trim()).filter(Boolean),
    colorways: draft.colorways
      .filter((c) => c.name.trim())
      .map((c) => ({
        ...c,
        id: c.id.trim() || slugifyProductId(c.name),
        name: c.name.trim(),
      })),
    gallery: draft.gallery?.filter((g) => g.src.trim()).length
      ? draft.gallery.filter((g) => g.src.trim())
      : undefined,
  };

  if (isNew) {
    let uniqueId = sanitized.id;
    let counter = 2;
    while (products.some((p) => p.id === uniqueId)) {
      uniqueId = `${sanitized.id}-${counter++}`;
    }
    const minRank = products.reduce((min, p) => Math.min(min, p.featuredRank), 1);
    const next = [{ ...sanitized, id: uniqueId, featuredRank: minRank - 1 }, ...products];
    return normalizeProductRanks(next);
  }

  return normalizeProductRanks(
    products.map((p) => (p.id === sanitized.id ? sanitized : p))
  );
}

export function deleteProduct(products: Product[], productId: string): Product[] {
  return normalizeProductRanks(products.filter((p) => p.id !== productId));
}

export function duplicateProduct(products: Product[], productId: string): Product[] {
  const source = products.find((p) => p.id === productId);
  if (!source) return products;

  const baseId = `${source.id}-copy`;
  let uniqueId = baseId;
  let counter = 2;
  while (products.some((p) => p.id === uniqueId)) {
    uniqueId = `${baseId}-${counter++}`;
  }

  const minRank = products.reduce((min, p) => Math.min(min, p.featuredRank), 1);
  const copy: Product = {
    ...source,
    id: uniqueId,
    sku: generateNextSku(products, source.category),
    name: `${source.name} (Copy)`,
    featuredRank: minRank - 1,
    colorways: source.colorways.map((c) => ({ ...c })),
    sizes: [...source.sizes],
    specs: source.specs.map((s) => ({ ...s })),
    care: [...source.care],
    gallery: source.gallery?.map((g) => ({ ...g })),
  };

  return normalizeProductRanks([copy, ...products]);
}

export function toggleProductAvailability(
  products: Product[],
  productId: string
): Product[] {
  return products.map((p) =>
    p.id === productId
      ? {
          ...p,
          availability: p.availability === 'In Stock' ? 'Limited Run' : 'In Stock',
        }
      : p
  );
}

export function moveProductRank(
  products: Product[],
  productId: string,
  direction: 'up' | 'down'
): Product[] {
  const ordered = normalizeProductRanks(products);
  const idx = ordered.findIndex((p) => p.id === productId);
  if (idx === -1) return ordered;

  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= ordered.length) return ordered;

  const next = [...ordered];
  [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
  return next.map((p, i) => ({ ...p, featuredRank: i + 1 }));
}

export function updateOrderStatus(
  orders: AdminOrder[],
  orderNumber: string,
  status: OrderStatus,
  conciergeNotes?: string
): AdminOrder[] {
  return orders.map((order) =>
    order.orderNumber === orderNumber
      ? {
          ...order,
          status,
          ...(typeof conciergeNotes === 'string' ? { conciergeNotes } : {}),
        }
      : order
  );
}

export function addSubscriber(
  subscribers: NewsletterSubscriber[],
  rawEmail: string,
  source: 'footer' | 'admin'
): { list: NewsletterSubscriber[]; added: boolean; error?: string } {
  const email = rawEmail.trim().toLowerCase();
  if (!validateEmail(email)) {
    return { list: subscribers, added: false, error: 'Please enter a valid email address.' };
  }
  if (subscribers.some((s) => s.email.toLowerCase() === email)) {
    return { list: subscribers, added: false };
  }
  const entry: NewsletterSubscriber = {
    id: `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    email,
    subscribedAt: new Date().toISOString(),
    source,
  };
  return { list: [entry, ...subscribers], added: true };
}

export function removeSubscriber(
  subscribers: NewsletterSubscriber[],
  id: string
): NewsletterSubscriber[] {
  return subscribers.filter((s) => s.id !== id);
}

export function buildSubscribersCsv(subscribers: NewsletterSubscriber[]): string {
  const header = 'Email,Source,Subscribed Date';
  const rows = subscribers.map((s) => {
    const safeEmail = `"${s.email.replace(/"/g, '""')}"`;
    const date = s.subscribedAt.slice(0, 10);
    return `${safeEmail},${s.source},${date}`;
  });
  return [header, ...rows].join('\n');
}

export interface AdminMetrics {
  totalProducts: number;
  menCount: number;
  womenCount: number;
  inStockCount: number;
  limitedRunCount: number;
  averagePriceEur: number;
  totalOrders: number;
  activeOrders: number;
  totalRevenueEur: number;
  totalSubscribers: number;
}

export function calculateAdminMetrics(
  products: Product[],
  orders: AdminOrder[],
  subscribers: NewsletterSubscriber[]
): AdminMetrics {
  const totalProducts = products.length;
  const menCount = products.filter((p) => p.category === 'men').length;
  const womenCount = products.filter((p) => p.category === 'women').length;
  const inStockCount = products.filter((p) => p.availability === 'In Stock').length;
  const limitedRunCount = products.filter((p) => p.availability === 'Limited Run').length;
  const averagePriceEur =
    totalProducts > 0
      ? Math.round(products.reduce((sum, p) => sum + p.priceEur, 0) / totalProducts)
      : 0;

  const validOrders = orders.filter((o) => o.status !== 'Cancelled');
  const activeOrders = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Dispatched'
  ).length;
  const totalRevenueEur = validOrders.reduce((sum, o) => sum + o.totalEur, 0);

  return {
    totalProducts,
    menCount,
    womenCount,
    inStockCount,
    limitedRunCount,
    averagePriceEur,
    totalOrders: orders.length,
    activeOrders,
    totalRevenueEur,
    totalSubscribers: subscribers.length,
  };
}

export function validateStoreSettings(
  settings: StoreSettings
): Partial<Record<keyof StoreSettings, string>> {
  const errors: Partial<Record<keyof StoreSettings, string>> = {};
  if (!settings.heroTitle.trim()) {
    errors.heroTitle = 'Hero headline cannot be empty.';
  }
  if (!validateEmail(settings.conciergeEmail)) {
    errors.conciergeEmail = 'Enter a valid concierge email address.';
  }
  if (!Number.isFinite(settings.freeShippingThresholdEur) || settings.freeShippingThresholdEur < 0) {
    errors.freeShippingThresholdEur = 'Enter a valid non-negative amount.';
  }
  if (!Number.isFinite(settings.standardShippingEur) || settings.standardShippingEur < 0) {
    errors.standardShippingEur = 'Enter a valid non-negative courier fee.';
  }
  return errors;
}

export function formatCountWord(count: number): string {
  const words = [
    'Zero',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
  ];
  return words[count] ?? String(count);
}
