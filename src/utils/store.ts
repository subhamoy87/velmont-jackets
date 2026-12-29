import {
  CartItem,
  CheckoutErrors,
  CheckoutFormData,
  CollectionCategory,
  JacketSize,
  OrderReceipt,
  Product,
  ProductColorway,
  SortOption,
} from '../types';

export const FREE_SHIPPING_THRESHOLD_EUR = 900;
export const STANDARD_SHIPPING_EUR = 25;

export function formatEUR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `€${safe.toLocaleString('en-IE')}`;
}

export function filterAndSortProducts(
  products: Product[],
  category: CollectionCategory,
  query: string,
  sort: SortOption
): Product[] {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory = category === 'all' || product.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.subtitle.toLowerCase().includes(normalizedQuery) ||
      product.leatherType.toLowerCase().includes(normalizedQuery) ||
      product.category.toLowerCase().includes(normalizedQuery) ||
      product.colorways.some((c) => c.name.toLowerCase().includes(normalizedQuery))
    );
  });

  const sorted = [...filtered];
  if (sort === 'price-asc') {
    sorted.sort((a, b) => a.priceEur - b.priceEur);
  } else if (sort === 'price-desc') {
    sorted.sort((a, b) => b.priceEur - a.priceEur);
  } else {
    sorted.sort((a, b) => a.featuredRank - b.featuredRank);
  }

  return sorted;
}

export function buildCartKey(productId: string, colorwayId: string, size: JacketSize): string {
  return `${productId}::${colorwayId}::${size}`;
}

export function addOrIncrementItem(
  items: CartItem[],
  product: Product,
  colorway: ProductColorway,
  size: JacketSize
): CartItem[] {
  const key = buildCartKey(product.id, colorway.id, size);
  const existing = items.find((item) => item.key === key);

  if (existing) {
    return items.map((item) =>
      item.key === key ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item
    );
  }

  const nextItem: CartItem = {
    key,
    productId: product.id,
    name: product.name,
    category: product.category,
    priceEur: product.priceEur,
    image: product.image,
    colorwayId: colorway.id,
    colorwayName: colorway.name,
    size,
    quantity: 1,
  };

  return [...items, nextItem];
}

export function updateItemQuantity(items: CartItem[], key: string, delta: number): CartItem[] {
  return items
    .map((item) => {
      if (item.key !== key) return item;
      return { ...item, quantity: Math.min(10, item.quantity + delta) };
    })
    .filter((item) => item.quantity > 0);
}

export function removeItemFromCart(items: CartItem[], key: string): CartItem[] {
  return items.filter((item) => item.key !== key);
}

export interface CartSummary {
  itemCount: number;
  subtotalEur: number;
  shippingEur: number;
  totalEur: number;
  qualifiesForFreeShipping: boolean;
  amountToFreeShippingEur: number;
}

export function calculateCartSummary(
  items: CartItem[],
  freeShippingThresholdEur: number = FREE_SHIPPING_THRESHOLD_EUR,
  standardShippingEur: number = STANDARD_SHIPPING_EUR
): CartSummary {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalEur = items.reduce((sum, item) => sum + item.priceEur * item.quantity, 0);

  if (subtotalEur === 0) {
    return {
      itemCount: 0,
      subtotalEur: 0,
      shippingEur: 0,
      totalEur: 0,
      qualifiesForFreeShipping: false,
      amountToFreeShippingEur: freeShippingThresholdEur,
    };
  }

  const qualifiesForFreeShipping = subtotalEur >= freeShippingThresholdEur;
  const shippingEur = qualifiesForFreeShipping ? 0 : standardShippingEur;
  const totalEur = subtotalEur + shippingEur;
  const amountToFreeShippingEur = Math.max(0, freeShippingThresholdEur - subtotalEur);

  return {
    itemCount,
    subtotalEur,
    shippingEur,
    totalEur,
    qualifiesForFreeShipping,
    amountToFreeShippingEur,
  };
}

export function validateEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function validateCheckoutForm(data: CheckoutFormData): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (data.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!validateEmail(data.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (data.phone.trim().replace(/\D/g, '').length < 7) {
    errors.phone = 'Please enter a reachable telephone number.';
  }
  if (data.address.trim().length < 5) {
    errors.address = 'Please enter your street address.';
  }
  if (data.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }
  if (data.country.trim().length < 2) {
    errors.country = 'Please select a destination country.';
  }
  if (data.postalCode.trim().length < 3) {
    errors.postalCode = 'Please enter a valid postal code.';
  }

  return errors;
}

export function generateOrderNumber(seed?: number): string {
  const year = new Date().getFullYear();
  const suffix =
    typeof seed === 'number'
      ? String(Math.abs(Math.floor(seed)) % 10000).padStart(4, '0')
      : String(1000 + Math.floor(Math.random() * 9000));
  return `VM-${year}-${suffix}`;
}

export function createOrderReceipt(
  items: CartItem[],
  customer: CheckoutFormData,
  seed?: number,
  freeShippingThresholdEur: number = FREE_SHIPPING_THRESHOLD_EUR,
  standardShippingEur: number = STANDARD_SHIPPING_EUR
): OrderReceipt {
  const summary = calculateCartSummary(items, freeShippingThresholdEur, standardShippingEur);
  return {
    orderNumber: generateOrderNumber(seed),
    createdAt: new Date().toISOString(),
    items: items.map((item) => ({ ...item })),
    subtotalEur: summary.subtotalEur,
    shippingEur: summary.shippingEur,
    totalEur: summary.totalEur,
    customer: { ...customer },
  };
}
