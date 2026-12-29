export type CollectionCategory = 'all' | 'men' | 'women';

export type JacketSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export type PaymentMethod = 'card' | 'cod';

export interface ProductColorway {
  id: string;
  name: string;
  swatchHex: string;
  /** Subtle CSS filter to reflect alternate tannery shades on studio photography. */
  imageFilter?: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductGalleryItem {
  label: string;
  src: string;
  alt: string;
  blendMode?: 'multiply' | 'normal';
  imageFit?: 'cover' | 'contain';
  imageScaleClass?: string;
  objectPositionClass?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: 'men' | 'women';
  priceEur: number;
  image: string;
  imageAlt: string;
  blendMode?: 'multiply';
  imageFit?: 'cover' | 'contain';
  imageScaleClass?: string;
  gallery?: ProductGalleryItem[];
  leatherType: string;
  fitNotes: string;
  availability: 'In Stock' | 'Limited Run';
  description: string;
  editorialNote: string;
  featuredRank: number;
  colorways: ProductColorway[];
  sizes: JacketSize[];
  specs: ProductSpec[];
  care: string[];
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  category: 'men' | 'women';
  priceEur: number;
  image: string;
  colorwayId: string;
  colorwayName: string;
  size: JacketSize;
  quantity: number;
}

export interface CheckoutFormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  notes: string;
}

export interface CheckoutErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
}

export interface OrderReceipt {
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  subtotalEur: number;
  shippingEur: number;
  totalEur: number;
  customer: CheckoutFormData;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled';

export interface AdminOrder extends OrderReceipt {
  status: OrderStatus;
  conciergeNotes?: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
  source: 'footer' | 'admin';
}

export interface StoreSettings {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  seasonNote: string;
  collectionIntro: string;
  freeShippingThresholdEur: number;
  standardShippingEur: number;
  conciergeEmail: string;
  atelierAddressLine1: string;
  atelierAddressLine2: string;
}

export type AdminTab = 'overview' | 'products' | 'orders' | 'subscribers' | 'settings';

