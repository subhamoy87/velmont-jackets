import { useEffect, useMemo, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { AtelierSection } from './components/AtelierSection';
import { BagDrawer } from './components/BagDrawer';
import { CareAndSizeSection } from './components/CareAndSizeSection';
import { CollectionSection } from './components/CollectionSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductModal } from './components/ProductModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { PRODUCTS } from './data/products';
import {
  AdminOrder,
  CartItem,
  CheckoutFormData,
  CollectionCategory,
  JacketSize,
  NewsletterSubscriber,
  OrderReceipt,
  OrderStatus,
  Product,
  ProductColorway,
  SortOption,
  StoreSettings,
} from './types';
import {
  addSubscriber,
  DEFAULT_STORE_SETTINGS,
  deleteProduct,
  duplicateProduct,
  moveProductRank,
  normalizeProductRanks,
  removeSubscriber,
  toggleProductAvailability,
  updateOrderStatus,
  upsertProduct,
} from './utils/admin';
import {
  addOrIncrementItem,
  calculateCartSummary,
  createOrderReceipt,
  filterAndSortProducts,
  removeItemFromCart,
  updateItemQuantity,
} from './utils/store';

const STORAGE_KEYS = {
  bag: 'velmont_bag_v1',
  wishlist: 'velmont_wishlist_v1',
  receipt: 'velmont_last_receipt_v1',
  products: 'velmont_products_v1',
  seededIds: 'velmont_seeded_ids_v1',
  orders: 'velmont_orders_v1',
  subscribers: 'velmont_subscribers_v1',
  settings: 'velmont_settings_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    const stored = loadJson<Product[] | null>(STORAGE_KEYS.products, null);
    const defaultIds = PRODUCTS.map((p) => p.id);

    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      try {
        window.localStorage.setItem(STORAGE_KEYS.seededIds, JSON.stringify(defaultIds));
      } catch {
        // Ignore storage quota errors
      }
      return normalizeProductRanks(PRODUCTS);
    }

    const seededIds = new Set<string>(
      loadJson<string[]>(STORAGE_KEYS.seededIds, stored.map((p) => p.id))
    );
    const newlyAdded = PRODUCTS.filter(
      (p) => !seededIds.has(p.id) && !stored.some((s) => s.id === p.id)
    );

    if (newlyAdded.length > 0) {
      const mergedIds = Array.from(new Set([...seededIds, ...defaultIds]));
      try {
        window.localStorage.setItem(STORAGE_KEYS.seededIds, JSON.stringify(mergedIds));
      } catch {
        // Ignore storage quota errors
      }
      return normalizeProductRanks([
        ...newlyAdded.map((p, idx) => ({ ...p, featuredRank: -newlyAdded.length + idx })),
        ...stored,
      ]);
    }

    return normalizeProductRanks(stored);
  });
  const [orders, setOrders] = useState<AdminOrder[]>(() =>
    loadJson<AdminOrder[]>(STORAGE_KEYS.orders, [])
  );
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>(() =>
    loadJson<NewsletterSubscriber[]>(STORAGE_KEYS.subscribers, [])
  );
  const [settings, setSettings] = useState<StoreSettings>(() => ({
    ...DEFAULT_STORE_SETTINGS,
    ...loadJson<Partial<StoreSettings>>(STORAGE_KEYS.settings, {}),
  }));

  const [bagItems, setBagItems] = useState<CartItem[]>(() =>
    loadJson<CartItem[]>(STORAGE_KEYS.bag, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [lastReceipt, setLastReceipt] = useState<OrderReceipt | null>(() =>
    loadJson<OrderReceipt | null>(STORAGE_KEYS.receipt, null)
  );

  const [adminOpen, setAdminOpen] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.hash === '#admin'
  );

  const [category, setCategory] = useState<CollectionCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('featured');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [sizeGuideTab, setSizeGuideTab] = useState<'men' | 'women'>('men');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const safePersist = (key: string, value: unknown) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      setToastMessage('Browser storage is full — export a backup in Storefront settings.');
    }
  };

  useEffect(() => {
    safePersist(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    safePersist(STORAGE_KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    safePersist(STORAGE_KEYS.subscribers, subscribers);
  }, [subscribers]);

  useEffect(() => {
    safePersist(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bag, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    if (!lastReceipt) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.receipt, JSON.stringify(lastReceipt));
    } catch {
      // Ignore storage quota errors
    }
  }, [lastReceipt]);

  useEffect(() => {
    const syncHash = () => {
      setAdminOpen(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || adminOpen) return;
      if (sizeGuideOpen) {
        setSizeGuideOpen(false);
      } else if (selectedProduct) {
        setSelectedProduct(null);
      } else if (bagOpen) {
        setBagOpen(false);
      } else if (wishlistOpen) {
        setWishlistOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminOpen, sizeGuideOpen, selectedProduct, bagOpen, wishlistOpen]);

  useEffect(() => {
    const hasOverlay = !adminOpen && (Boolean(selectedProduct) || bagOpen || wishlistOpen || sizeGuideOpen);
    if (!hasOverlay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [adminOpen, selectedProduct, bagOpen, wishlistOpen, sizeGuideOpen]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, category, searchQuery, sortOption),
    [products, category, searchQuery, sortOption]
  );

  const wishlistedProducts = useMemo(
    () => products.filter((product) => wishlistIds.includes(product.id)),
    [products, wishlistIds]
  );

  const cartSummary = useMemo(
    () =>
      calculateCartSummary(
        bagItems,
        settings.freeShippingThresholdEur,
        settings.standardShippingEur
      ),
    [bagItems, settings.freeShippingThresholdEur, settings.standardShippingEur]
  );

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenAdmin = () => {
    window.location.hash = 'admin';
    setAdminOpen(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleExitAdmin = () => {
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setAdminOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleAddToBag = (
    product: Product,
    colorway: ProductColorway,
    size: JacketSize
  ) => {
    setBagItems((prev) => addOrIncrementItem(prev, product, colorway, size));
    setToastMessage(`Added ${product.name} (${size}) to your bag.`);
    setBagOpen(true);
  };

  const handleQuickAdd = (product: Product) => {
    const defaultSize: JacketSize = product.sizes.includes('M')
      ? 'M'
      : product.sizes[0];
    handleAddToBag(product, product.colorways[0], defaultSize);
  };

  const handleToggleWishlist = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (target) {
        setToastMessage(
          exists
            ? `Removed ${target.name} from saved pieces.`
            : `Saved ${target.name} to your wishlist.`
        );
      }
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleMoveWishlistToBag = (product: Product) => {
    const defaultSize: JacketSize = product.sizes.includes('M')
      ? 'M'
      : product.sizes[0];
    setWishlistIds((prev) => prev.filter((id) => id !== product.id));
    setWishlistOpen(false);
    handleAddToBag(product, product.colorways[0], defaultSize);
  };

  const handleCompleteOrder = (customer: CheckoutFormData): OrderReceipt => {
    const receipt = createOrderReceipt(
      bagItems,
      customer,
      settings.freeShippingThresholdEur,
      settings.standardShippingEur
    );
    const adminOrder: AdminOrder = {
      ...receipt,
      status: 'Pending',
      conciergeNotes: customer.notes || '',
    };
    setOrders((prev) => [adminOrder, ...prev]);
    setLastReceipt(receipt);
    setBagItems([]);
    return receipt;
  };

  const handleSaveProduct = (draft: Product, isNew: boolean) => {
    setProducts((prev) => upsertProduct(prev, draft, isNew));
    setToastMessage(
      isNew ? `Added ${draft.name} to the collection.` : `Updated ${draft.name}.`
    );
  };

  const handleDeleteProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => deleteProduct(prev, productId));
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
    setSelectedProduct((prev) => (prev?.id === productId ? null : prev));
    if (target) setToastMessage(`Removed ${target.name} from the catalog.`);
  };

  const handleDuplicateProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => duplicateProduct(prev, productId));
    if (target) setToastMessage(`Duplicated ${target.name}.`);
  };

  const handleMoveProductRank = (productId: string, direction: 'up' | 'down') => {
    setProducts((prev) => moveProductRank(prev, productId, direction));
  };

  const handleToggleAvailability = (productId: string) => {
    setProducts((prev) => toggleProductAvailability(prev, productId));
  };

  const handleResetCatalog = () => {
    setProducts(normalizeProductRanks(PRODUCTS));
    setToastMessage('Default VELMONT catalog restored.');
  };

  const handleUpdateOrderStatus = (
    orderNumber: string,
    status: OrderStatus,
    notes?: string
  ) => {
    setOrders((prev) => updateOrderStatus(prev, orderNumber, status, notes));
    setToastMessage(`Order ${orderNumber} updated to ${status}.`);
  };

  const handleDeleteOrder = (orderNumber: string) => {
    setOrders((prev) => prev.filter((o) => o.orderNumber !== orderNumber));
    setToastMessage(`Deleted reservation ${orderNumber}.`);
  };

  const handleAddSubscriber = (
    email: string,
    source: 'footer' | 'admin' = 'admin'
  ): { added: boolean; error?: string } => {
    const result = addSubscriber(subscribers, email, source);
    if (result.error) return { added: false, error: result.error };
    setSubscribers(result.list);
    if (result.added && source === 'admin') {
      setToastMessage(`Added ${email.trim().toLowerCase()} to Private Dispatch.`);
    }
    return { added: result.added };
  };

  const handleRemoveSubscriber = (id: string) => {
    setSubscribers((prev) => removeSubscriber(prev, id));
    setToastMessage('Removed subscriber from Private Dispatch.');
  };

  const handleSaveSettings = (nextSettings: StoreSettings) => {
    setSettings(nextSettings);
    setToastMessage('Storefront settings saved.');
  };

  const handleImportBackup = (payload: {
    products?: Product[];
    orders?: AdminOrder[];
    subscribers?: NewsletterSubscriber[];
    settings?: StoreSettings;
  }) => {
    if (payload.products && Array.isArray(payload.products)) {
      setProducts(normalizeProductRanks(payload.products));
    }
    if (payload.orders && Array.isArray(payload.orders)) {
      setOrders(payload.orders);
    }
    if (payload.subscribers && Array.isArray(payload.subscribers)) {
      setSubscribers(payload.subscribers);
    }
    if (payload.settings && typeof payload.settings === 'object') {
      setSettings({ ...DEFAULT_STORE_SETTINGS, ...payload.settings });
    }
    setToastMessage('Backup imported successfully.');
  };

  const handleOpenSearch = () => {
    setSearchOpen(true);
    scrollToSection('collection');
  };

  const handleOpenSizeGuide = (tab: 'men' | 'women' = 'men') => {
    setSizeGuideTab(tab);
    setSizeGuideOpen(true);
  };

  if (adminOpen) {
    return (
      <>
        <AdminPanel
          products={products}
          orders={orders}
          subscribers={subscribers}
          settings={settings}
          onExit={handleExitAdmin}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onDuplicateProduct={handleDuplicateProduct}
          onMoveProductRank={handleMoveProductRank}
          onToggleAvailability={handleToggleAvailability}
          onResetCatalog={handleResetCatalog}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
          onAddSubscriber={(email) => handleAddSubscriber(email, 'admin')}
          onRemoveSubscriber={handleRemoveSubscriber}
          onSaveSettings={handleSaveSettings}
          onImportBackup={handleImportBackup}
        />

        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 z-[70] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 bg-[#141414] px-5 py-3 text-center text-[13px] tracking-[0.03em] text-[#F6F3EE] shadow-lg animate-slide-up sm:w-auto sm:max-w-none sm:whitespace-nowrap"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F3EE] text-[#141414]">
      <Header
        bagCount={cartSummary.itemCount}
        wishlistCount={wishlistIds.length}
        activeCategory={category}
        onSelectCategory={setCategory}
        onNavigateSection={scrollToSection}
        onOpenSearch={handleOpenSearch}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenBag={() => setBagOpen(true)}
      />

      <main>
        <Hero
          settings={settings}
          onExploreCollection={() => scrollToSection('collection')}
          onExploreAtelier={() => scrollToSection('atelier')}
        />

        <CollectionSection
          products={filteredProducts}
          totalCount={products.length}
          introCopy={settings.collectionIntro}
          category={category}
          searchQuery={searchQuery}
          searchOpen={searchOpen}
          sortOption={sortOption}
          wishlistIds={wishlistIds}
          onCategoryChange={setCategory}
          onSearchChange={setSearchQuery}
          onToggleSearch={setSearchOpen}
          onSortChange={setSortOption}
          onSelectProduct={setSelectedProduct}
          onToggleWishlist={handleToggleWishlist}
          onQuickAdd={handleQuickAdd}
          onResetFilters={() => {
            setCategory('all');
            setSearchQuery('');
            setSearchOpen(false);
            setSortOption('featured');
          }}
        />

        <AtelierSection />

        <CareAndSizeSection
          freeShippingThresholdEur={settings.freeShippingThresholdEur}
          onOpenSizeGuide={() => handleOpenSizeGuide('men')}
        />
      </main>

      <Footer
        settings={settings}
        onSelectCategory={setCategory}
        onNavigateSection={scrollToSection}
        onOpenSizeGuide={() => handleOpenSizeGuide('men')}
        onSubscribeNewsletter={(email) => handleAddSubscriber(email, 'footer')}
        onOpenAdmin={handleOpenAdmin}
      />

      <ProductModal
        product={selectedProduct}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
        onToggleWishlist={handleToggleWishlist}
        onOpenSizeGuide={handleOpenSizeGuide}
      />

      <SizeGuideModal
        open={sizeGuideOpen}
        initialTab={sizeGuideTab}
        onClose={() => setSizeGuideOpen(false)}
      />

      <WishlistDrawer
        open={wishlistOpen}
        products={wishlistedProducts}
        onClose={() => setWishlistOpen(false)}
        onRemove={handleToggleWishlist}
        onMoveToBag={handleMoveWishlistToBag}
        onSelectProduct={setSelectedProduct}
      />

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        lastReceipt={lastReceipt}
        freeShippingThresholdEur={settings.freeShippingThresholdEur}
        standardShippingEur={settings.standardShippingEur}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={(key, delta) =>
          setBagItems((prev) => updateItemQuantity(prev, key, delta))
        }
        onRemoveItem={(key) =>
          setBagItems((prev) => removeItemFromCart(prev, key))
        }
        onCompleteOrder={handleCompleteOrder}
      />

      {/* Quiet transient status toast */}
      {toastMessage && !bagOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 bg-[#141414] px-5 py-3 text-center text-[13px] tracking-[0.03em] text-[#F6F3EE] shadow-lg animate-slide-up sm:w-auto sm:max-w-none sm:whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
