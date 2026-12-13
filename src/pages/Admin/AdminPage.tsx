import React, { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  FolderKanban,
  LogOut,
  Package,
  RotateCcw,
  Settings,
  ShieldAlert,
  Tag,
  Users,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { CategorySlug, Coupon, OrderStatus, PaymentStatus, Product } from '@/types';
import { ALL_ORDER_STATUSES, ALL_PAYMENT_STATUSES } from '@/utils/orders';
import { formatDateShort, formatDateTime, formatINR } from '@/utils/format';
import { SeoHead } from '@/components/Seo/SeoHead';
import { ConfirmDialog } from '@/components/Modal/ConfirmDialog';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'categories'
  | 'customers'
  | 'returns'
  | 'coupons'
  | 'reports'
  | 'settings';

export const AdminPage: React.FC = () => {
  const {
    products,
    categories,
    coupons,
    orders,
    user,
    adminLogs,
    adminAuthenticated,
    localeConfig,
    adminSignOut,
    adminUpdateOrder,
    adminUpdateProduct,
    adminResetProductOverride,
    adminUpdateCategory,
    adminToggleCoupon,
    adminAddCoupon,
    setLocaleConfig,
    resetLocalStoreData,
  } = useStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilterStatus, setOrderFilterStatus] = useState<string>('All');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [nextOrderStatus, setNextOrderStatus] = useState<OrderStatus>('Confirmed');
  const [nextPaymentStatus, setNextPaymentStatus] =
    useState<PaymentStatus>('COD Payable');
  const [orderNote, setOrderNote] = useState('');

  const [prodSearch, setProdSearch] = useState('');
  const [prodCategory, setProdCategory] = useState<string>('All');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState('');
  const [editSellPrice, setEditSellPrice] = useState('');
  const [editOrigPrice, setEditOrigPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editInStock, setEditInStock] = useState(true);

  const [editingCatSlug, setEditingCatSlug] = useState<CategorySlug | null>(null);
  const [catTagline, setCatTagline] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponValue, setNewCouponValue] = useState('10');
  const [newCouponMin, setNewCouponMin] = useState('1499');
  const [newCouponDesc, setNewCouponDesc] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'flat'>('percentage');

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const stats = useMemo(() => {
    const inStockCount = products.filter((p) => p.inStock).length;
    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalPayable, 0);
    const pendingReturns = orders.filter(
      (o) =>
        o.status === 'Return Requested' ||
        o.status === 'Return Approved' ||
        o.status === 'Cancelled'
    ).length;

    const categoryBreakdown = categories.map((cat) => {
      const catProducts = products.filter((p) => p.category === cat.slug);
      const avgPrice =
        catProducts.reduce((sum, p) => sum + p.sellingPrice, 0) /
        Math.max(1, catProducts.length);
      const totalStock = catProducts.reduce((sum, p) => sum + p.stockCount, 0);
      return {
        slug: cat.slug,
        name: cat.name,
        count: catProducts.length,
        inStock: catProducts.filter((p) => p.inStock).length,
        avgPrice,
        totalStock,
      };
    });

    return {
      totalProducts: products.length,
      inStockCount,
      totalOrders: orders.length,
      totalRevenue,
      pendingReturns,
      categoryBreakdown,
    };
  }, [products, categories, orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilterStatus !== 'All' && o.status !== orderFilterStatus) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderFilterStatus]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products
      .filter((p) => {
        if (prodCategory !== 'All' && p.category !== prodCategory) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q)
        );
      })
      .slice(0, 40);
  }, [products, prodSearch, prodCategory]);

  const returnQueue = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === 'Cancelled' ||
          o.status === 'Return Requested' ||
          o.status === 'Return Approved' ||
          o.status === 'Returned'
      ),
    [orders]
  );

  const customersList = useMemo(() => {
    const map = new Map<
      string,
      { name: string; email: string; orders: number; totalSpent: number; lastDate?: string }
    >();
    if (user.email) {
      map.set(user.email.toLowerCase(), {
        name: user.name,
        email: user.email,
        orders: 0,
        totalSpent: 0,
      });
    }
    for (const o of orders) {
      const key = (o.customerEmail || o.customerName).toLowerCase();
      const prev = map.get(key) || {
        name: o.customerName,
        email: o.customerEmail || 'Guest checkout',
        orders: 0,
        totalSpent: 0,
      };
      map.set(key, {
        ...prev,
        name: o.customerName,
        orders: prev.orders + 1,
        totalSpent: prev.totalSpent + (o.status === 'Cancelled' ? 0 : o.totalPayable),
        lastDate: prev.lastDate || o.createdAt,
      });
    }
    return Array.from(map.values());
  }, [user, orders]);

  if (!adminAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const openOrderEditor = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    setSelectedOrderId(orderId);
    setNextOrderStatus(target.status);
    setNextPaymentStatus(target.paymentStatus);
    setOrderNote('');
  };

  const openProductEditor = (p: Product) => {
    setEditingProduct(p);
    setEditName(p.name);
    setEditSellPrice(String(p.sellingPrice));
    setEditOrigPrice(String(p.originalPrice));
    setEditStock(String(p.stockCount));
    setEditInStock(p.inStock);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const sp = Math.max(100, Number(editSellPrice) || editingProduct.sellingPrice);
    const op = Math.max(sp, Number(editOrigPrice) || sp);
    const st = Math.max(0, Math.floor(Number(editStock) || 0));
    adminUpdateProduct(editingProduct.id, {
      name: editName.trim() || editingProduct.name,
      sellingPrice: sp,
      originalPrice: op,
      stockCount: st,
      inStock: editInStock && st > 0,
    });
    setEditingProduct(null);
  };

  const handleAddCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const c: Coupon = {
      code: newCouponCode.trim().toUpperCase(),
      description:
        newCouponDesc.trim() || `${newCouponValue}${newCouponType === 'percentage' ? '%' : ' INR'} off promo code`,
      discountType: newCouponType,
      value: Math.max(1, Number(newCouponValue) || 10),
      minOrder: Math.max(0, Number(newCouponMin) || 0),
    };
    const res = adminAddCoupon(c);
    if (res.ok) {
      setNewCouponCode('');
      setNewCouponDesc('');
    }
  };

  const TABS: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Dashboard', icon: <BarChart3 size={14} aria-hidden="true" /> },
    { id: 'orders', label: `Orders (${orders.length})`, icon: <Package size={14} aria-hidden="true" /> },
    { id: 'products', label: `Products (${products.length})`, icon: <FolderKanban size={14} aria-hidden="true" /> },
    { id: 'categories', label: 'Categories', icon: <FolderKanban size={14} aria-hidden="true" /> },
    { id: 'customers', label: `Customers (${customersList.length})`, icon: <Users size={14} aria-hidden="true" /> },
    { id: 'returns', label: `Returns (${returnQueue.length})`, icon: <RotateCcw size={14} aria-hidden="true" /> },
    { id: 'coupons', label: `Coupons (${coupons.length})`, icon: <Tag size={14} aria-hidden="true" /> },
    { id: 'reports', label: 'Reports & Activity', icon: <Activity size={14} aria-hidden="true" /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={14} aria-hidden="true" /> },
  ];

  return (
    <div>
      <SeoHead
        title="Merchandising & Admin Suite | GirlGlow"
        description="GirlGlow local storefront merchandising, order tracking updates, inventory controls, and coupon settings."
        canonicalPath="/admin"
      />
      <section className="gg-page-header gg-surface-lavender-blush">
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '16px',
          }}
        >
          <div>
            <span className="editorial-eyebrow">GirlGlow Operations Workspace</span>
            <h1 className="gg-page-header__title">Merchandising Suite</h1>
            <p className="gg-page-header__sub">
              Metrics reflect actual records in browser storage paired with GirlGlow&apos;s 300-SKU catalogue.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/" className="btn-secondary">
              View Storefront
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                adminSignOut();
                navigate('/admin/login');
              }}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="gg-notice" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <ShieldAlert size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>
              <strong>Local State Notice:</strong> All order totals, inventory edits, and customer metrics are calculated strictly from real records in browser storage. Real production administration requires server-side authentication and databases.
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Admin workspace sections"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`gg-filter-pill ${activeTab === tab.id ? 'gg-filter-pill--active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '38px', paddingInline: '14px' }}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '16px',
                }}
              >
                <div className="gg-panel glass-pearl">
                  <span className="editorial-eyebrow">Catalogue SKUs</span>
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginTop: '8px' }}>
                    {stats.totalProducts}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-grey)' }}>
                    {stats.inStockCount} listed in stock
                  </p>
                </div>
                <div className="gg-panel glass-lavender">
                  <span className="editorial-eyebrow">Recorded Local Orders</span>
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginTop: '8px' }}>
                    {stats.totalOrders}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-grey)' }}>
                    Actual browser checkout count
                  </p>
                </div>
                <div className="gg-panel glass-blush">
                  <span className="editorial-eyebrow">Returns &amp; Cancellations</span>
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginTop: '8px' }}>
                    {stats.pendingReturns}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-grey)' }}>
                    Requires or awaiting review
                  </p>
                </div>
                <div className="gg-panel glass-sage">
                  <span className="editorial-eyebrow">Recorded Order Total</span>
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginTop: '8px' }}>
                    {formatINR(stats.totalRevenue)}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-grey)' }}>
                    Sum of active local orders
                  </p>
                </div>
              </div>

              <div className="gg-panel" style={{ overflowX: 'auto' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', marginBottom: '12px' }}>
                  Recent Local Orders
                </h2>
                {orders.length === 0 ? (
                  <p style={{ color: 'var(--color-grey)', fontSize: '0.9rem' }}>
                    No local orders have been created yet in this browser. Complete checkout on the storefront to test order &amp; tracking updates live.
                  </p>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px', fontSize: '0.88rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--color-border-strong)', textAlign: 'left' }}>
                        <th style={{ padding: '10px 8px' }}>Order ID</th>
                        <th style={{ padding: '10px 8px' }}>Customer</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                        <th style={{ padding: '10px 8px' }}>Payment</th>
                        <th style={{ padding: '10px 8px' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 6).map((o) => (
                        <tr key={o.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                          <td style={{ padding: '10px 8px', fontWeight: 600 }}>{o.id}</td>
                          <td style={{ padding: '10px 8px' }}>{o.customerName}</td>
                          <td style={{ padding: '10px 8px' }}>{o.status}</td>
                          <td style={{ padding: '10px 8px' }}>{o.paymentStatus}</td>
                          <td style={{ padding: '10px 8px' }}>{formatINR(o.totalPayable)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div className="gg-panel" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                <input
                  className="gg-input"
                  style={{ flex: 1, minWidth: '220px' }}
                  placeholder="Search by Order ID or customer..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
                <select
                  className="gg-sort-select"
                  value={orderFilterStatus}
                  onChange={(e) => setOrderFilterStatus(e.target.value)}
                  aria-label="Filter orders by status"
                >
                  <option value="All">All Statuses</option>
                  {ALL_ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {selectedOrderId && (
                <div className="gg-panel glass-lavender" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>Update Order #{selectedOrderId}</strong>
                    <button type="button" onClick={() => setSelectedOrderId('')} style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      Close
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                    <select
                      className="gg-sort-select"
                      value={nextOrderStatus}
                      onChange={(e) => setNextOrderStatus(e.target.value as OrderStatus)}
                      aria-label="Select new order status"
                    >
                      {ALL_ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <select
                      className="gg-sort-select"
                      value={nextPaymentStatus}
                      onChange={(e) => setNextPaymentStatus(e.target.value as PaymentStatus)}
                      aria-label="Select payment status"
                    >
                      {ALL_PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>{ps}</option>
                      ))}
                    </select>
                    <input
                      className="gg-input"
                      placeholder="Optional tracking update note..."
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ alignSelf: 'flex-start' }}
                    onClick={() => {
                      adminUpdateOrder(selectedOrderId, {
                        status: nextOrderStatus,
                        paymentStatus: nextPaymentStatus,
                        note: orderNote,
                      });
                      setSelectedOrderId('');
                    }}
                  >
                    Save Order Update
                  </button>
                </div>
              )}

              <div className="gg-panel" style={{ overflowX: 'auto' }}>
                {filteredOrders.length === 0 ? (
                  <p style={{ color: 'var(--color-grey)' }}>No matching local orders found.</p>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '680px', fontSize: '0.86rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--color-border-strong)', textAlign: 'left' }}>
                        <th style={{ padding: '10px 8px' }}>Order ID</th>
                        <th style={{ padding: '10px 8px' }}>Customer</th>
                        <th style={{ padding: '10px 8px' }}>Date</th>
                        <th style={{ padding: '10px 8px' }}>Order Status</th>
                        <th style={{ padding: '10px 8px' }}>Payment</th>
                        <th style={{ padding: '10px 8px' }}>Total</th>
                        <th style={{ padding: '10px 8px' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((o) => (
                        <tr key={o.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                          <td style={{ padding: '10px 8px', fontWeight: 600 }}>{o.id}</td>
                          <td style={{ padding: '10px 8px' }}>{o.customerName}</td>
                          <td style={{ padding: '10px 8px' }}>{formatDateShort(o.createdAt)}</td>
                          <td style={{ padding: '10px 8px' }}>{o.status}</td>
                          <td style={{ padding: '10px 8px' }}>{o.paymentStatus}</td>
                          <td style={{ padding: '10px 8px' }}>{formatINR(o.totalPayable)}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ minHeight: '32px', padding: '4px 10px', fontSize: '0.7rem' }}
                              onClick={() => openOrderEditor(o.id)}
                            >
                              Update Status
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div className="gg-panel" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <input
                  className="gg-input"
                  style={{ flex: 1, minWidth: '220px' }}
                  placeholder="Search catalogue by product name, ID, or SKU..."
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                />
                <select
                  className="gg-sort-select"
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  aria-label="Filter products by category"
                >
                  <option value="All">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>

              {editingProduct && (
                <form className="gg-panel glass-lavender" onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>Editing {editingProduct.id}</strong>
                    <button type="button" onClick={() => setEditingProduct(null)} style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      Cancel
                    </button>
                  </div>
                  <div className="gg-form-grid">
                    <div className="gg-field gg-field--full">
                      <label htmlFor="adm-p-name">Product Name</label>
                      <input id="adm-p-name" className="gg-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
                    </div>
                    <div className="gg-field">
                      <label htmlFor="adm-p-sell">Selling Price (₹)</label>
                      <input id="adm-p-sell" type="number" className="gg-input" value={editSellPrice} onChange={(e) => setEditSellPrice(e.target.value)} />
                    </div>
                    <div className="gg-field">
                      <label htmlFor="adm-p-orig">Original Price (₹)</label>
                      <input id="adm-p-orig" type="number" className="gg-input" value={editOrigPrice} onChange={(e) => setEditOrigPrice(e.target.value)} />
                    </div>
                    <div className="gg-field">
                      <label htmlFor="adm-p-stock">Stock Units</label>
                      <input id="adm-p-stock" type="number" className="gg-input" value={editStock} onChange={(e) => setEditStock(e.target.value)} />
                    </div>
                    <div className="gg-field" style={{ justifyContent: 'flex-end' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', minHeight: '44px' }}>
                        <input type="checkbox" checked={editInStock} onChange={(e) => setEditInStock(e.target.checked)} />
                        <span>Available in Storefront</span>
                      </label>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button type="submit" className="btn-primary">Save Product Changes</button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        adminResetProductOverride(editingProduct.id);
                        setEditingProduct(null);
                      }}
                    >
                      Restore Base Data
                    </button>
                  </div>
                </form>
              )}

              <div className="gg-panel" style={{ overflowX: 'auto' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-grey)', marginBottom: '10px' }}>
                  Showing up to 40 matching items. Changes update live on Category, Search, and Product Detail views.
                </p>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '680px', fontSize: '0.86rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border-strong)', textAlign: 'left' }}>
                      <th style={{ padding: '10px 8px' }}>ID</th>
                      <th style={{ padding: '10px 8px' }}>Product</th>
                      <th style={{ padding: '10px 8px' }}>Price</th>
                      <th style={{ padding: '10px 8px' }}>Stock</th>
                      <th style={{ padding: '10px 8px' }}>Status</th>
                      <th style={{ padding: '10px 8px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '10px 8px', fontWeight: 600 }}>{p.id}</td>
                        <td style={{ padding: '10px 8px' }}>{p.name}</td>
                        <td style={{ padding: '10px 8px' }}>{formatINR(p.sellingPrice)}</td>
                        <td style={{ padding: '10px 8px' }}>{p.stockCount}</td>
                        <td style={{ padding: '10px 8px', color: p.inStock ? 'var(--color-deep-forest)' : 'var(--color-rosewood)', fontWeight: 600 }}>
                          {p.inStock ? 'In Stock' : 'Out of Stock'}
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ minHeight: '32px', padding: '4px 10px', fontSize: '0.7rem' }}
                            onClick={() => openProductEditor(p)}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {editingCatSlug && (
                <div className="gg-panel glass-lavender" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <strong>Editing Category: {editingCatSlug}</strong>
                  <input className="gg-input" value={catTagline} onChange={(e) => setCatTagline(e.target.value)} placeholder="Tagline" />
                  <input className="gg-input" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Description" />
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => {
                        adminUpdateCategory(editingCatSlug, { tagline: catTagline.trim(), description: catDesc.trim() });
                        setEditingCatSlug(null);
                      }}
                    >
                      Save Category
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => setEditingCatSlug(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="gg-panel" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border-strong)', textAlign: 'left' }}>
                      <th style={{ padding: '10px 8px' }}>Category</th>
                      <th style={{ padding: '10px 8px' }}>Tagline</th>
                      <th style={{ padding: '10px 8px' }}>Subcategories</th>
                      <th style={{ padding: '10px 8px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat.slug} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '10px 8px', fontWeight: 600 }}>{cat.name}</td>
                        <td style={{ padding: '10px 8px' }}>{cat.tagline}</td>
                        <td style={{ padding: '10px 8px' }}>{cat.subcategories.length}</td>
                        <td style={{ padding: '10px 8px' }}>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ minHeight: '32px', padding: '4px 10px', fontSize: '0.7rem' }}
                            onClick={() => {
                              setEditingCatSlug(cat.slug);
                              setCatTagline(cat.tagline);
                              setCatDesc(cat.description);
                            }}
                          >
                            Edit Copy
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="gg-panel" style={{ overflowX: 'auto' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', marginBottom: '12px' }}>
                Local Customer Profiles &amp; Checkout Contacts
              </h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '560px', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border-strong)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 8px' }}>Name</th>
                    <th style={{ padding: '10px 8px' }}>Email</th>
                    <th style={{ padding: '10px 8px' }}>Local Orders</th>
                    <th style={{ padding: '10px 8px' }}>Total Recorded</th>
                  </tr>
                </thead>
                <tbody>
                  {customersList.map((c) => (
                    <tr key={c.email} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 600 }}>{c.name}</td>
                      <td style={{ padding: '10px 8px' }}>{c.email}</td>
                      <td style={{ padding: '10px 8px' }}>{c.orders}</td>
                      <td style={{ padding: '10px 8px' }}>{formatINR(c.totalSpent)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="gg-panel" style={{ overflowX: 'auto' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', marginBottom: '12px' }}>
                Cancellations &amp; Return Requests
              </h2>
              {returnQueue.length === 0 ? (
                <p style={{ color: 'var(--color-grey)' }}>No cancellation or return requests recorded in this browser.</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '620px', fontSize: '0.86rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border-strong)', textAlign: 'left' }}>
                      <th style={{ padding: '10px 8px' }}>Order ID</th>
                      <th style={{ padding: '10px 8px' }}>Customer</th>
                      <th style={{ padding: '10px 8px' }}>Status</th>
                      <th style={{ padding: '10px 8px' }}>Reason</th>
                      <th style={{ padding: '10px 8px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {returnQueue.map((o) => (
                      <tr key={o.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '10px 8px', fontWeight: 600 }}>{o.id}</td>
                        <td style={{ padding: '10px 8px' }}>{o.customerName}</td>
                        <td style={{ padding: '10px 8px' }}>{o.status}</td>
                        <td style={{ padding: '10px 8px' }}>{o.returnReason || o.cancellationReason || '—'}</td>
                        <td style={{ padding: '10px 8px', display: 'flex', gap: '6px' }}>
                          {o.status === 'Return Requested' && (
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ minHeight: '32px', padding: '4px 10px', fontSize: '0.7rem' }}
                              onClick={() => adminUpdateOrder(o.id, { status: 'Return Approved', note: 'Return request approved by Admin.' })}
                            >
                              Approve Return
                            </button>
                          )}
                          {o.status === 'Return Approved' && (
                            <button
                              type="button"
                              className="btn-primary"
                              style={{ minHeight: '32px', padding: '4px 10px', fontSize: '0.7rem' }}
                              onClick={() => adminUpdateOrder(o.id, { status: 'Returned', note: 'Returned piece received and recorded.' })}
                            >
                              Mark Returned
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'coupons' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <form className="gg-panel" onSubmit={handleAddCouponSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem' }}>Add Local Promo Code</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }}>
                  <input className="gg-input" placeholder="Code (e.g. FESTIVE20)" value={newCouponCode} onChange={(e) => setNewCouponCode(e.target.value)} required />
                  <select className="gg-sort-select" value={newCouponType} onChange={(e) => setNewCouponType(e.target.value as 'percentage' | 'flat')}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat (₹)</option>
                  </select>
                  <input type="number" className="gg-input" placeholder="Value" value={newCouponValue} onChange={(e) => setNewCouponValue(e.target.value)} />
                  <input type="number" className="gg-input" placeholder="Min Bag ₹" value={newCouponMin} onChange={(e) => setNewCouponMin(e.target.value)} />
                </div>
                <input className="gg-input" placeholder="Description" value={newCouponDesc} onChange={(e) => setNewCouponDesc(e.target.value)} />
                <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }}>Create Coupon</button>
              </form>

              <div className="gg-panel" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border-strong)', textAlign: 'left' }}>
                      <th style={{ padding: '10px 8px' }}>Code</th>
                      <th style={{ padding: '10px 8px' }}>Offer</th>
                      <th style={{ padding: '10px 8px' }}>Min Bag</th>
                      <th style={{ padding: '10px 8px' }}>Status</th>
                      <th style={{ padding: '10px 8px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.map((c) => (
                      <tr key={c.code} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '10px 8px', fontWeight: 600 }}>{c.code}</td>
                        <td style={{ padding: '10px 8px' }}>{c.description}</td>
                        <td style={{ padding: '10px 8px' }}>{formatINR(c.minOrder)}</td>
                        <td style={{ padding: '10px 8px' }}>{c.active === false ? 'Paused' : 'Active'}</td>
                        <td style={{ padding: '10px 8px' }}>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ minHeight: '32px', padding: '4px 10px', fontSize: '0.7rem' }}
                            onClick={() => adminToggleCoupon(c.code)}
                          >
                            {c.active === false ? 'Enable' : 'Pause'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="gg-panel">
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', marginBottom: '14px' }}>
                  Category Inventory &amp; Average Price Distribution
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {stats.categoryBreakdown.map((row) => {
                    const widthPct = Math.min(100, Math.round((row.avgPrice / 5500) * 100));
                    return (
                      <div key={row.slug}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '4px' }}>
                          <strong>{row.name} ({row.inStock}/{row.count} in stock · {row.totalStock} units)</strong>
                          <span>Avg. {formatINR(row.avgPrice)}</span>
                        </div>
                        <div style={{ height: '10px', backgroundColor: 'var(--color-pearl-white)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
                          <div style={{ width: `${widthPct}%`, height: '100%', background: 'linear-gradient(90deg, var(--color-deep-lavender), var(--color-dusty-rose))' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="gg-panel">
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', marginBottom: '12px' }}>
                  Activity History ({adminLogs.length})
                </h2>
                {adminLogs.length === 0 ? (
                  <p style={{ color: 'var(--color-grey)' }}>No admin modifications recorded in this session yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {adminLogs.slice(0, 20).map((log) => (
                      <div key={log.id} className="glass-pearl" style={{ padding: '10px 14px', borderRadius: 'var(--radius-xs)', display: 'flex', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', fontSize: '0.84rem' }}>
                        <div>
                          <strong>{log.action}</strong> · <span>{log.target}</span>
                          <p style={{ color: 'var(--color-graphite)', fontSize: '0.8rem' }}>{log.detail}</p>
                        </div>
                        <span style={{ color: 'var(--color-grey)', fontSize: '0.76rem' }}>{formatDateTime(log.timestamp)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="gg-panel" style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '640px' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem' }}>Store &amp; Locale Settings</h2>
              <div>
                <span style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Size Guide Measurement Unit
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {(['inches', 'cm'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      className={`gg-size-pill ${localeConfig.measurementUnit === unit ? 'gg-size-pill--active' : ''}`}
                      onClick={() => setLocaleConfig({ measurementUnit: unit })}
                    >
                      {unit.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Region &amp; Currency Default
                </span>
                <p style={{ fontSize: '0.86rem', color: 'var(--color-graphite)' }}>
                  India (IN) · Indian Rupee (INR / ₹) · Indian phone &amp; 6-digit PIN code validation active.
                </p>
              </div>

              <div style={{ paddingTop: '12px', borderTop: '1px solid var(--color-border)' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', marginBottom: '6px' }}>
                  Reset Local Storefront Data
                </h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--color-grey)', marginBottom: '12px' }}>
                  Clears cart, wishlist, local orders, product overrides, and session logs saved in this browser.
                </p>
                <button type="button" className="btn-secondary" onClick={() => setConfirmResetOpen(true)}>
                  Reset All Local Data
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset All Local Data?"
        description="This clears local orders, cart items, wishlist items, product overrides, and admin logs saved in this browser."
        confirmLabel="Reset Data"
        cancelLabel="Cancel"
        onConfirm={resetLocalStoreData}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
