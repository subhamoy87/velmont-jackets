import { ChangeEvent, FormEvent, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Download,
  LayoutDashboard,
  Mail,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AdminOrder,
  AdminTab,
  NewsletterSubscriber,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types';
import {
  buildSubscribersCsv,
  calculateAdminMetrics,
  ORDER_STATUS_LIST,
  validateStoreSettings,
} from '../utils/admin';
import { formatEUR } from '../utils/store';
import { AdminProductEditor } from './AdminProductEditor';
import { SafeImage } from './SafeImage';

interface AdminPanelProps {
  products: Product[];
  orders: AdminOrder[];
  subscribers: NewsletterSubscriber[];
  settings: StoreSettings;
  onExit: () => void;
  onSaveProduct: (draft: Product, isNew: boolean) => void;
  onDeleteProduct: (productId: string) => void;
  onDuplicateProduct: (productId: string) => void;
  onMoveProductRank: (productId: string, direction: 'up' | 'down') => void;
  onToggleAvailability: (productId: string) => void;
  onResetCatalog: () => void;
  onUpdateOrderStatus: (orderNumber: string, status: OrderStatus, notes?: string) => void;
  onDeleteOrder: (orderNumber: string) => void;
  onAddSubscriber: (email: string) => { added: boolean; error?: string };
  onRemoveSubscriber: (id: string) => void;
  onSaveSettings: (settings: StoreSettings) => void;
  onImportBackup: (payload: {
    products?: Product[];
    orders?: AdminOrder[];
    subscribers?: NewsletterSubscriber[];
    settings?: StoreSettings;
  }) => void;
}

export function AdminPanel({
  products,
  orders,
  subscribers,
  settings,
  onExit,
  onSaveProduct,
  onDeleteProduct,
  onDuplicateProduct,
  onMoveProductRank,
  onToggleAvailability,
  onResetCatalog,
  onUpdateOrderStatus,
  onDeleteOrder,
  onAddSubscriber,
  onRemoveSubscriber,
  onSaveSettings,
  onImportBackup,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Products filters & confirmation state
  const [prodQuery, setProdQuery] = useState('');
  const [prodDeptFilter, setProdDeptFilter] = useState<'all' | 'men' | 'women'>('all');
  const [prodAvailFilter, setProdAvailFilter] = useState<'all' | 'In Stock' | 'Limited Run'>('all');
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(null);
  const [confirmResetCatalog, setConfirmResetCatalog] = useState(false);

  // Orders state
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);

  // Subscribers state
  const [subQuery, setSubQuery] = useState('');
  const [newSubEmail, setNewSubEmail] = useState('');
  const [subError, setSubError] = useState<string | null>(null);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [settingsErrors, setSettingsErrors] = useState<Partial<Record<keyof StoreSettings, string>>>({});
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const metrics = useMemo(
    () => calculateAdminMetrics(products, orders, subscribers),
    [products, orders, subscribers]
  );

  const orderedProducts = useMemo(
    () => [...products].sort((a, b) => a.featuredRank - b.featuredRank),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    return orderedProducts.filter((p) => {
      if (prodDeptFilter !== 'all' && p.category !== prodDeptFilter) return false;
      if (prodAvailFilter !== 'all' && p.availability !== prodAvailFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.leatherType.toLowerCase().includes(q)
      );
    });
  }, [orderedProducts, prodQuery, prodDeptFilter, prodAvailFilter]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const filteredSubscribers = useMemo(() => {
    const q = subQuery.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter((s) => s.email.toLowerCase().includes(q));
  }, [subscribers, subQuery]);

  const openNewEditor = () => {
    setEditingProduct(null);
    setEditorOpen(true);
  };

  const openEditEditor = (product: Product) => {
    setEditingProduct(product);
    setEditorOpen(true);
  };

  const handleAddSubscriberSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onAddSubscriber(newSubEmail);
    if (res.error) {
      setSubError(res.error);
      return;
    }
    if (!res.added) {
      setSubError('That email address is already registered.');
      return;
    }
    setSubError(null);
    setNewSubEmail('');
  };

  const handleDownloadCsv = () => {
    const csv = buildSubscribersCsv(subscribers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `velmont-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSettingsSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateStoreSettings(settingsDraft);
    if (Object.keys(validation).length > 0) {
      setSettingsErrors(validation);
      setSettingsSaved(false);
      return;
    }
    setSettingsErrors({});
    onSaveSettings(settingsDraft);
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2600);
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products,
      orders,
      subscribers,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `velmont-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Store backup downloaded.');
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') {
        setBackupMessage('Invalid backup file format.');
        return;
      }
      onImportBackup({
        products: Array.isArray(parsed.products) ? parsed.products : undefined,
        orders: Array.isArray(parsed.orders) ? parsed.orders : undefined,
        subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : undefined,
        settings: parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : undefined,
      });
      if (parsed.settings) {
        setSettingsDraft(parsed.settings);
      }
      setBackupMessage('Backup restored successfully.');
    } catch {
      setBackupMessage('Could not parse the selected JSON backup.');
    }
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package, count: metrics.totalProducts },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, count: metrics.totalOrders },
    { id: 'subscribers', label: 'Dispatch', icon: Mail, count: metrics.totalSubscribers },
    { id: 'settings', label: 'Storefront', icon: Settings },
  ];

  const isFiltered =
    prodQuery.trim().length > 0 || prodDeptFilter !== 'all' || prodAvailFilter !== 'all';

  return (
    <div className="min-h-screen bg-[#F6F3EE] text-[#141414] flex flex-col">
      {/* Top House Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#DED7CC] bg-[#F6F3EE]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-4 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
            <span className="font-serif text-[16px] sm:text-[18px] tracking-[0.16em] sm:tracking-[0.22em] whitespace-nowrap shrink-0 text-[#141414]">
              VELMONT
            </span>
            <span aria-hidden="true" className="h-4 w-px shrink-0 bg-[#CFC7BA]" />
            <span className="truncate text-[10.5px] sm:text-[11px] font-medium tracking-[0.1em] sm:tracking-[0.14em] uppercase whitespace-nowrap text-[#785F34]">
              House Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openNewEditor}
              className="hidden sm:inline-flex items-center gap-2 bg-[#141414] px-4 py-2 text-[12px] font-medium tracking-[0.06em] text-[#F6F3EE] cursor-pointer hover:bg-[#2B2927] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Add Jacket</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 border border-[#CFC7BA] px-4 py-2 text-[12px] font-medium tracking-[0.06em] text-[#141414] cursor-pointer hover:border-[#141414] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span className="hidden sm:inline">View Storefront</span>
              <span className="sm:hidden">Store</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row">
        {/* Sidebar navigation (desktop) / scrollable horizontal bar (mobile) */}
        <aside className="border-b border-[#DED7CC] bg-[#EFEAE1]/55 lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r lg:py-8">
          <nav
            aria-label="Admin sections"
            className="flex overflow-x-auto px-4 py-2 gap-1 lg:flex-col lg:px-5 lg:py-0"
          >
            {navItems.map(({ id, label, icon: Icon, count }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-[13px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#141414] text-[#F6F3EE] font-medium'
                      : 'text-[#4A463F] hover:bg-[#E7E0D4] hover:text-[#141414]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                    <span>{label}</span>
                  </span>
                  {typeof count === 'number' && (
                    <span
                      className={`text-[11px] tabular-nums ${
                        active ? 'text-[#E0CFA8]' : 'text-[#787268]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block mt-10 border-t border-[#DED7CC] px-6 pt-6 text-[12px] leading-relaxed text-[#5C574F]">
            <p className="font-medium text-[#141414]">Local Workspace Storage</p>
            <p className="mt-1">
              Changes save instantly in this browser. Use Storefront &rarr; Backup to export JSON.
            </p>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10 overflow-x-hidden">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-10">
              <div className="border-b border-[#DED7CC] pb-6">
                <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#785F34]">
                  Limassol Atelier Management
                </p>
                <h1 className="mt-1.5 font-serif text-3xl font-normal">
                  House Overview
                </h1>
              </div>

              {/* Clean typographic KPI strip */}
              <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                <div className="border-t border-[#141414] pt-4">
                  <p className="text-[11px] tracking-[0.1em] uppercase text-[#5C574F]">
                    Catalog Silhouettes
                  </p>
                  <p className="mt-2 font-serif text-4xl font-normal tabular-nums text-[#141414]">
                    {metrics.totalProducts}
                  </p>
                  <p className="mt-1 text-[12px] text-[#5C574F] tabular-nums">
                    {metrics.menCount} Men &middot; {metrics.womenCount} Women
                  </p>
                </div>

                <div className="border-t border-[#141414] pt-4">
                  <p className="text-[11px] tracking-[0.1em] uppercase text-[#5C574F]">
                    Reservation Revenue
                  </p>
                  <p className="mt-2 font-serif text-4xl font-normal tabular-nums text-[#141414]">
                    {formatEUR(metrics.totalRevenueEur)}
                  </p>
                  <p className="mt-1 text-[12px] text-[#5C574F] tabular-nums">
                    {metrics.totalOrders} total &middot; {metrics.activeOrders} active
                  </p>
                </div>

                <div className="border-t border-[#141414] pt-4">
                  <p className="text-[11px] tracking-[0.1em] uppercase text-[#5C574F]">
                    Average Piece Price
                  </p>
                  <p className="mt-2 font-serif text-4xl font-normal tabular-nums text-[#141414]">
                    {formatEUR(metrics.averagePriceEur)}
                  </p>
                  <p className="mt-1 text-[12px] text-[#5C574F] tabular-nums">
                    {metrics.limitedRunCount} Limited Run &middot; {metrics.inStockCount} In Stock
                  </p>
                </div>

                <div className="border-t border-[#141414] pt-4">
                  <p className="text-[11px] tracking-[0.1em] uppercase text-[#5C574F]">
                    Private Dispatch
                  </p>
                  <p className="mt-2 font-serif text-4xl font-normal tabular-nums text-[#141414]">
                    {metrics.totalSubscribers}
                  </p>
                  <p className="mt-1 text-[12px] text-[#5C574F]">
                    Newsletter subscribers
                  </p>
                </div>
              </div>

              {/* Quick recent reservations & featured catalog preview */}
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <section className="lg:col-span-7 border-t border-[#DED7CC] pt-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-xl font-normal">Recent Reservations</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-[12px] text-[#785F34] cursor-pointer hover:text-[#141414] border-b border-[#806739]/50 pb-0.5"
                    >
                      Manage all
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="mt-5 border border-dashed border-[#CFC7BA] bg-[#EFEAE1]/50 p-8 text-center">
                      <p className="text-[14px] text-[#5C574F]">
                        No order reservations yet. Orders placed through the storefront bag will appear here immediately.
                      </p>
                    </div>
                  ) : (
                    <ul className="mt-4 divide-y divide-[#DED7CC]">
                      {orders.slice(0, 5).map((order) => (
                        <li key={order.orderNumber} className="flex items-center justify-between gap-4 py-3.5 text-[13px]">
                          <div>
                            <p className="font-medium text-[#141414]">
                              {order.orderNumber} &middot; {order.customer.fullName}
                            </p>
                            <p className="text-[12px] text-[#5C574F]">
                              {order.customer.city}, {order.customer.country} &middot; {order.status}
                            </p>
                          </div>
                          <span className="font-medium tabular-nums text-[#141414]">
                            {formatEUR(order.totalEur)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="lg:col-span-5 border-t border-[#DED7CC] pt-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-xl font-normal">Top Featured Pieces</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="text-[12px] text-[#785F34] cursor-pointer hover:text-[#141414] border-b border-[#806739]/50 pb-0.5"
                    >
                      Edit catalog
                    </button>
                  </div>
                  <ul className="mt-4 divide-y divide-[#DED7CC]">
                    {orderedProducts.slice(0, 4).map((product) => (
                      <li key={product.id} className="flex items-center gap-3.5 py-3">
                        <div className="h-14 w-11 shrink-0 overflow-hidden bg-[#EFEAE1]">
                          <SafeImage
                            src={product.image}
                            alt={product.name}
                            className={`h-full w-full ${
                              product.imageFit === 'contain'
                                ? 'object-contain p-0.5'
                                : 'object-cover'
                            } ${product.blendMode === 'multiply' ? 'mix-blend-multiply' : ''}`}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate font-serif text-[15px] text-[#141414]">
                            {product.name}
                          </p>
                          <p className="text-[12px] text-[#5C574F]">
                            {product.sku} &middot; {product.availability}
                          </p>
                        </div>
                        <span className="text-[13px] font-medium tabular-nums text-[#141414]">
                          {formatEUR(product.priceEur)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          )}

          {/* PRODUCTS MANAGEMENT */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 border-b border-[#DED7CC] pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#785F34]">
                    Catalog Studio
                  </p>
                  <h1 className="mt-1.5 font-serif text-3xl font-normal">
                    Products ({products.length})
                  </h1>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={openNewEditor}
                    className="inline-flex sm:hidden items-center gap-1.5 bg-[#141414] px-3.5 py-2 text-[12px] font-medium tracking-[0.06em] text-[#F6F3EE] cursor-pointer hover:bg-[#2B2927] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>Add Jacket</span>
                  </button>
                  {confirmResetCatalog ? (
                    <div className="flex items-center gap-2 border border-[#9E2A2B]/40 bg-[#FBECEB] px-3 py-1.5 text-[12px]">
                      <span className="text-[#9E2A2B]">Restore default catalog?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onResetCatalog();
                          setConfirmResetCatalog(false);
                        }}
                        className="font-medium underline text-[#9E2A2B] cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetCatalog(false)}
                        className="text-[#5C574F] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmResetCatalog(true)}
                      className="inline-flex items-center gap-1.5 border border-[#CFC7BA] px-3.5 py-2 text-[12px] text-[#4A463F] cursor-pointer hover:border-[#141414] hover:text-[#141414]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>Restore Defaults</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Filters toolbar */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 max-w-sm">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#787268]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    aria-label="Filter products"
                    value={prodQuery}
                    onChange={(e) => setProdQuery(e.target.value)}
                    placeholder="Search name, SKU, or leather..."
                    className="w-full border border-[#D1C9BC] bg-[#FFFFFF] py-2 pl-9 pr-3 text-[13px] focus:border-[#141414] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    aria-label="Filter by department"
                    value={prodDeptFilter}
                    onChange={(e) =>
                      setProdDeptFilter(e.target.value as 'all' | 'men' | 'women')
                    }
                    className="border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13px]"
                  >
                    <option value="all">All Departments</option>
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                  </select>

                  <select
                    aria-label="Filter by availability"
                    value={prodAvailFilter}
                    onChange={(e) =>
                      setProdAvailFilter(
                        e.target.value as 'all' | 'In Stock' | 'Limited Run'
                      )
                    }
                    className="border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13px]"
                  >
                    <option value="all">All Availability</option>
                    <option value="In Stock">In Stock</option>
                    <option value="Limited Run">Limited Run</option>
                  </select>
                </div>
              </div>

              {/* Clean editorial data table */}
              <div className="overflow-x-auto border-t border-[#141414]">
                <table className="w-full min-w-[760px] text-left text-[13px]">
                  <thead className="border-b border-[#DED7CC] text-[11px] uppercase tracking-[0.1em] text-[#5C574F]">
                    <tr>
                      <th className="py-3 pr-3 font-medium">Order</th>
                      <th className="py-3 pr-4 font-medium">Silhouette</th>
                      <th className="py-3 pr-4 font-medium">SKU</th>
                      <th className="py-3 pr-4 font-medium">Department</th>
                      <th className="py-3 pr-4 font-medium">Price</th>
                      <th className="py-3 pr-4 font-medium">Status</th>
                      <th className="py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DED7CC]">
                    {filteredProducts.map((product, index) => {
                      const confirmDelete = confirmDeleteProdId === product.id;
                      return (
                        <tr key={product.id} className="hover:bg-[#EFEAE1]/45 transition-colors">
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <span className="w-5 text-[12px] tabular-nums text-[#5C574F]">
                                {product.featuredRank}
                              </span>
                              <button
                                type="button"
                                disabled={isFiltered || index === 0}
                                onClick={() => onMoveProductRank(product.id, 'up')}
                                aria-label={`Move ${product.name} up`}
                                className="p-1 text-[#5C574F] cursor-pointer hover:text-[#141414] disabled:opacity-25 disabled:cursor-not-allowed"
                              >
                                <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.7} />
                              </button>
                              <button
                                type="button"
                                disabled={isFiltered || index === filteredProducts.length - 1}
                                onClick={() => onMoveProductRank(product.id, 'down')}
                                aria-label={`Move ${product.name} down`}
                                className="p-1 text-[#5C574F] cursor-pointer hover:text-[#141414] disabled:opacity-25 disabled:cursor-not-allowed"
                              >
                                <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.7} />
                              </button>
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3.5">
                              <div className="h-14 w-11 shrink-0 overflow-hidden bg-[#EFEAE1]">
                                <SafeImage
                                  src={product.image}
                                  alt={product.name}
                                  className={`h-full w-full ${
                                    product.imageFit === 'contain'
                                      ? 'object-contain p-0.5'
                                      : 'object-cover'
                                  } ${product.blendMode === 'multiply' ? 'mix-blend-multiply' : ''}`}
                                />
                              </div>
                              <div>
                                <p className="font-serif text-[16px] leading-snug text-[#141414]">
                                  {product.name}
                                </p>
                                <p className="text-[12px] text-[#5C574F]">
                                  {product.leatherType} &middot; {product.gallery?.length || 1}{' '}
                                  {(product.gallery?.length || 1) === 1 ? 'view' : 'views'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-4 tabular-nums text-[#4A463F]">
                            {product.sku}
                          </td>
                          <td className="py-3 pr-4 capitalize text-[#4A463F]">
                            {product.category}
                          </td>
                          <td className="py-3 pr-4 font-medium tabular-nums text-[#141414]">
                            {formatEUR(product.priceEur)}
                          </td>
                          <td className="py-3 pr-4">
                            <button
                              type="button"
                              onClick={() => onToggleAvailability(product.id)}
                              title="Click to toggle availability"
                              className={`text-[12px] underline-offset-4 hover:underline cursor-pointer ${
                                product.availability === 'Limited Run'
                                  ? 'text-[#785F34] font-medium'
                                  : 'text-[#2F5238]'
                              }`}
                            >
                              {product.availability}
                            </button>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            {confirmDelete ? (
                              <span className="inline-flex items-center gap-2 text-[12px]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteProduct(product.id);
                                    setConfirmDeleteProdId(null);
                                  }}
                                  className="font-medium text-[#9E2A2B] underline cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProdId(null)}
                                  className="text-[#5C574F] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditEditor(product)}
                                  aria-label={`Edit ${product.name}`}
                                  className="p-2 text-[#4A463F] cursor-pointer hover:text-[#141414]"
                                >
                                  <Pencil className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDuplicateProduct(product.id)}
                                  aria-label={`Duplicate ${product.name}`}
                                  className="p-2 text-[#4A463F] cursor-pointer hover:text-[#141414]"
                                >
                                  <Copy className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProdId(product.id)}
                                  aria-label={`Delete ${product.name}`}
                                  className="p-2 text-[#4A463F] cursor-pointer hover:text-[#9E2A2B]"
                                >
                                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-[#5C574F]">
                          No products match your current filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS & RESERVATIONS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 border-b border-[#DED7CC] pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#785F34]">
                    Client Concierge
                  </p>
                  <h1 className="mt-1.5 font-serif text-3xl font-normal">
                    Orders &amp; Reservations ({orders.length})
                  </h1>
                </div>
                <select
                  aria-label="Filter orders by status"
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value as 'all' | OrderStatus)}
                  className="border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13px]"
                >
                  <option value="all">All Statuses</option>
                  {ORDER_STATUS_LIST.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="border border-dashed border-[#CFC7BA] bg-[#EFEAE1]/50 p-12 text-center">
                  <p className="font-serif text-xl text-[#141414]">
                    No order reservations recorded
                  </p>
                  <p className="mt-2 text-[13.5px] text-[#5C574F]">
                    Complete a reservation from the storefront Shopping Bag to manage dispatch status and concierge notes here.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#DED7CC] border-t border-[#141414]">
                  {filteredOrders.map((order) => {
                    const isOpen = expandedOrder === order.orderNumber;
                    return (
                      <li key={order.orderNumber} className="py-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <button
                            type="button"
                            onClick={() => setExpandedOrder(isOpen ? null : order.orderNumber)}
                            className="text-left cursor-pointer"
                          >
                            <p className="font-serif text-lg text-[#141414]">
                              {order.orderNumber} &middot; {order.customer.fullName}
                            </p>
                            <p className="text-[12.5px] text-[#5C574F]">
                              {order.createdAt.slice(0, 10)} &middot; {order.customer.city},{' '}
                              {order.customer.country} &middot; {order.items.length}{' '}
                              {order.items.length === 1 ? 'line' : 'lines'}
                            </p>
                          </button>

                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-[15px] font-medium tabular-nums text-[#141414]">
                              {formatEUR(order.totalEur)}
                            </span>
                            <select
                              aria-label={`Status for order ${order.orderNumber}`}
                              value={order.status}
                              onChange={(e) =>
                                onUpdateOrderStatus(
                                  order.orderNumber,
                                  e.target.value as OrderStatus,
                                  order.conciergeNotes
                                )
                              }
                              className="border border-[#D1C9BC] bg-[#FFFFFF] px-2.5 py-1.5 text-[12px]"
                            >
                              {ORDER_STATUS_LIST.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>

                            {confirmDeleteOrderId === order.orderNumber ? (
                              <span className="inline-flex items-center gap-2 text-[12px]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteOrder(order.orderNumber);
                                    setConfirmDeleteOrderId(null);
                                  }}
                                  className="font-medium text-[#9E2A2B] underline cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteOrderId(null)}
                                  className="text-[#5C574F] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteOrderId(order.orderNumber)}
                                aria-label={`Delete order ${order.orderNumber}`}
                                className="p-1.5 text-[#5C574F] hover:text-[#9E2A2B] cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                              </button>
                            )}
                          </div>
                        </div>

                        {isOpen && (
                          <div className="mt-4 grid grid-cols-1 gap-6 bg-[#EFEAE1]/65 p-5 md:grid-cols-2 text-[13px]">
                            <div className="space-y-1.5">
                              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#785F34]">
                                Client Delivery
                              </p>
                              <p className="text-[#141414]">{order.customer.email}</p>
                              <p className="text-[#4A463F]">{order.customer.phone}</p>
                              <p className="text-[#4A463F]">
                                {order.customer.address}, {order.customer.city}{' '}
                                {order.customer.postalCode}, {order.customer.country}
                              </p>
                              <p className="text-[#5C574F]">
                                Payment:{' '}
                                {order.customer.paymentMethod === 'cod'
                                  ? 'Cash on Delivery'
                                  : 'Card / Bank Transfer'}
                              </p>
                            </div>
                            <div className="space-y-2">
                              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#785F34]">
                                Reserved Pieces
                              </p>
                              {order.items.map((item) => (
                                <div key={item.key} className="flex justify-between gap-2">
                                  <span>
                                    {item.name} &middot; {item.colorwayName} ({item.size}) &times;{' '}
                                    {item.quantity}
                                  </span>
                                  <span className="tabular-nums">
                                    {formatEUR(item.priceEur * item.quantity)}
                                  </span>
                                </div>
                              ))}
                              <div className="pt-2">
                                <label
                                  htmlFor={`notes-${order.orderNumber}`}
                                  className="block text-[11px] uppercase tracking-[0.08em] text-[#5C574F]"
                                >
                                  Concierge Notes
                                </label>
                                <input
                                  id={`notes-${order.orderNumber}`}
                                  type="text"
                                  value={order.conciergeNotes ?? ''}
                                  onChange={(e) =>
                                    onUpdateOrderStatus(
                                      order.orderNumber,
                                      order.status,
                                      e.target.value
                                    )
                                  }
                                  placeholder="Garment bag check, DHL tracking ref..."
                                  className="mt-1 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-2.5 py-1.5 text-[12.5px]"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* SUBSCRIBERS */}
          {activeTab === 'subscribers' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 border-b border-[#DED7CC] pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#785F34]">
                    Private Dispatch
                  </p>
                  <h1 className="mt-1.5 font-serif text-3xl font-normal">
                    Subscribers ({subscribers.length})
                  </h1>
                </div>
                <button
                  type="button"
                  disabled={subscribers.length === 0}
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-2 border border-[#141414] px-4 py-2 text-[12px] font-medium tracking-[0.06em] cursor-pointer hover:bg-[#141414] hover:text-[#F6F3EE] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Export CSV</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <form onSubmit={handleAddSubscriberSubmit} noValidate className="flex gap-2">
                  <input
                    type="email"
                    aria-label="Add VIP subscriber email"
                    value={newSubEmail}
                    onChange={(e) => {
                      setNewSubEmail(e.target.value);
                      if (subError) setSubError(null);
                    }}
                    placeholder="Add VIP client email..."
                    className="flex-1 border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13px] focus:border-[#141414] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-[#141414] px-4 py-2 text-[12px] font-medium tracking-[0.06em] text-[#F6F3EE] cursor-pointer hover:bg-[#2B2927]"
                  >
                    Add
                  </button>
                </form>

                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#787268]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    aria-label="Search subscribers"
                    value={subQuery}
                    onChange={(e) => setSubQuery(e.target.value)}
                    placeholder="Search registered emails..."
                    className="w-full border border-[#D1C9BC] bg-[#FFFFFF] py-2 pl-9 pr-3 text-[13px] focus:border-[#141414] focus:outline-none"
                  />
                </div>
              </div>
              {subError && <p role="alert" className="text-[12px] text-[#9E2A2B]">{subError}</p>}

              {filteredSubscribers.length === 0 ? (
                <div className="border border-dashed border-[#CFC7BA] bg-[#EFEAE1]/50 p-10 text-center text-[13.5px] text-[#5C574F]">
                  No Private Dispatch subscribers match yet. Sign-ups from the footer newsletter appear here automatically.
                </div>
              ) : (
                <div className="overflow-x-auto border-t border-[#141414]">
                  <table className="w-full text-left text-[13px]">
                    <thead className="border-b border-[#DED7CC] text-[11px] uppercase tracking-[0.1em] text-[#5C574F]">
                      <tr>
                        <th className="py-3 pr-4 font-medium">Email</th>
                        <th className="py-3 pr-4 font-medium">Source</th>
                        <th className="py-3 pr-4 font-medium">Date</th>
                        <th className="py-3 font-medium text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DED7CC]">
                      {filteredSubscribers.map((sub) => (
                        <tr key={sub.id}>
                          <td className="py-3 pr-4 text-[#141414]">{sub.email}</td>
                          <td className="py-3 pr-4 capitalize text-[#5C574F]">{sub.source}</td>
                          <td className="py-3 pr-4 tabular-nums text-[#5C574F]">
                            {sub.subscribedAt.slice(0, 10)}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => onRemoveSubscriber(sub.id)}
                              aria-label={`Remove subscriber ${sub.email}`}
                              className="p-1.5 text-[#5C574F] hover:text-[#9E2A2B] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* STOREFRONT SETTINGS & BACKUP */}
          {activeTab === 'settings' && (
            <div className="space-y-8 max-w-3xl">
              <div className="border-b border-[#DED7CC] pb-6">
                <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#785F34]">
                  Storefront Configuration
                </p>
                <h1 className="mt-1.5 font-serif text-3xl font-normal">
                  Brand &amp; Commerce Settings
                </h1>
              </div>

              <form onSubmit={handleSaveSettingsSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="set-eyebrow" className="block text-[12px] font-medium">
                      Hero Eyebrow
                    </label>
                    <input
                      id="set-eyebrow"
                      type="text"
                      value={settingsDraft.heroEyebrow}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({ ...prev, heroEyebrow: e.target.value }))
                      }
                      className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="set-season" className="block text-[12px] font-medium">
                      Seasonal Edition Note
                    </label>
                    <input
                      id="set-season"
                      type="text"
                      value={settingsDraft.seasonNote}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({ ...prev, seasonNote: e.target.value }))
                      }
                      className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13.5px]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="set-title" className="block text-[12px] font-medium">
                    Hero Headline
                  </label>
                  <input
                    id="set-title"
                    type="text"
                    value={settingsDraft.heroTitle}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, heroTitle: e.target.value }))
                    }
                    className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[14px]"
                  />
                  {settingsErrors.heroTitle && (
                    <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                      {settingsErrors.heroTitle}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="set-subtitle" className="block text-[12px] font-medium">
                    Hero Subhead
                  </label>
                  <textarea
                    id="set-subtitle"
                    rows={3}
                    value={settingsDraft.heroSubtitle}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                    }
                    className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13.5px]"
                  />
                </div>

                <div>
                  <label htmlFor="set-intro" className="block text-[12px] font-medium">
                    Collection Intro Copy (leave blank for automatic silhouette count)
                  </label>
                  <input
                    id="set-intro"
                    type="text"
                    value={settingsDraft.collectionIntro}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, collectionIntro: e.target.value }))
                    }
                    placeholder="Auto-generated from live product count"
                    className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13.5px]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[#DED7CC] pt-6">
                  <div>
                    <label htmlFor="set-free-ship" className="block text-[12px] font-medium">
                      Complimentary EU Shipping Threshold (€)
                    </label>
                    <input
                      id="set-free-ship"
                      type="number"
                      min={0}
                      value={settingsDraft.freeShippingThresholdEur}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({
                          ...prev,
                          freeShippingThresholdEur: Number(e.target.value),
                        }))
                      }
                      className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[14px] tabular-nums"
                    />
                    {settingsErrors.freeShippingThresholdEur && (
                      <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                        {settingsErrors.freeShippingThresholdEur}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="set-courier" className="block text-[12px] font-medium">
                      Standard EU Courier Fee (€)
                    </label>
                    <input
                      id="set-courier"
                      type="number"
                      min={0}
                      value={settingsDraft.standardShippingEur}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({
                          ...prev,
                          standardShippingEur: Number(e.target.value),
                        }))
                      }
                      className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[14px] tabular-nums"
                    />
                    {settingsErrors.standardShippingEur && (
                      <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                        {settingsErrors.standardShippingEur}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#DED7CC] pt-6">
                  <div>
                    <label htmlFor="set-email" className="block text-[12px] font-medium">
                      Concierge Email
                    </label>
                    <input
                      id="set-email"
                      type="email"
                      value={settingsDraft.conciergeEmail}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({ ...prev, conciergeEmail: e.target.value }))
                      }
                      className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13px]"
                    />
                    {settingsErrors.conciergeEmail && (
                      <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                        {settingsErrors.conciergeEmail}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="set-addr1" className="block text-[12px] font-medium">
                      Atelier Address Line 1
                    </label>
                    <input
                      id="set-addr1"
                      type="text"
                      value={settingsDraft.atelierAddressLine1}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({
                          ...prev,
                          atelierAddressLine1: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="set-addr2" className="block text-[12px] font-medium">
                      Atelier Address Line 2
                    </label>
                    <input
                      id="set-addr2"
                      type="text"
                      value={settingsDraft.atelierAddressLine2}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({
                          ...prev,
                          atelierAddressLine2: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2 text-[13px]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-2">
                  <button
                    type="submit"
                    className="bg-[#141414] px-6 py-2.5 text-[12px] font-medium tracking-[0.08em] text-[#F6F3EE] cursor-pointer hover:bg-[#2B2927]"
                  >
                    Save Store Settings
                  </button>
                  {settingsSaved && (
                    <span className="text-[13px] text-[#2F5238]">
                      Settings saved and applied live.
                    </span>
                  )}
                </div>
              </form>

              {/* JSON Backup & Restore */}
              <div className="border-t border-[#DED7CC] pt-8 space-y-4">
                <h2 className="font-serif text-xl font-normal">Backup &amp; Restore</h2>
                <p className="text-[13.5px] text-[#5C574F]">
                  Export your entire VELMONT catalog, order reservations, subscribers, and store settings to a portable JSON file, or restore an earlier backup.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-2 border border-[#141414] px-4 py-2 text-[12px] font-medium tracking-[0.06em] cursor-pointer hover:bg-[#141414] hover:text-[#F6F3EE] transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>Export Backup JSON</span>
                  </button>

                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center gap-2 border border-[#CFC7BA] px-4 py-2 text-[12px] font-medium tracking-[0.06em] cursor-pointer hover:border-[#141414] transition-colors"
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>Import Backup JSON</span>
                  </button>
                </div>
                {backupMessage && (
                  <p className="text-[13px] text-[#785F34]">{backupMessage}</p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <AdminProductEditor
        open={editorOpen}
        product={editingProduct}
        existingProducts={products}
        onClose={() => setEditorOpen(false)}
        onSave={onSaveProduct}
      />
    </div>
  );
}
