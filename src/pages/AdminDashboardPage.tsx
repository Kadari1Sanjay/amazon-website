import React, { useMemo, useState } from 'react';
import { formatINR, IMAGES, Product, ProductCategory, PRODUCTS } from '../data/catalog';
import { DEFAULT_OWNER_ADMIN_EMAIL, OrderLineItem, OrderRecord, PaymentMethod, useStore } from '../store/StoreContext';
import { ProductImage } from '../components/ProductImage';
import {
  CategoryRevenueColumnChart,
  CityChartRow,
  CityDemandBarChart,
  PaymentShareDonutChart,
  PurchasedProductChartRow,
  PurchasedProductsBarChart,
  PurchaseTrendAreaChart,
  TrendPoint,
} from '../components/AdminAnalyticsCharts';

type AdminTab = 'analytics' | 'products' | 'orders' | 'security';
type PurchasedSortKey = 'revenue' | 'units' | 'orders' | 'recent' | 'name';

const CATEGORIES: ProductCategory[] = [
  'Mobiles',
  'Computers & Laptops',
  'Electronics',
  'Fashion',
  'Home & Kitchen',
  'Books & Beauty',
];

const STUDIO_IMAGE_PRESETS: { label: string; src: string }[] = [
  { label: 'Red Evening Dress', src: IMAGES.redEveningDress },
  { label: 'Yellow Anarkali Dress', src: IMAGES.yellowAnarkaliDress },
  { label: 'Denim Shirt Dress', src: IMAGES.denimSummerDress },
  { label: 'Floral Midi Dress', src: IMAGES.womensDress },
  { label: 'Men Kurta Pajama', src: IMAGES.mensKurtaPajama },
  { label: 'Men Formal Suit', src: IMAGES.mensFormalSuit },
  { label: 'Men Wedding Sherwani', src: IMAGES.mensSherwaniDress },
  { label: 'Men Denim Jacket', src: IMAGES.mensDenimJacket },
  { label: 'Men Polo & Chinos', src: IMAGES.mensPoloChinos },
  { label: 'Men Casual Shirt', src: IMAGES.mensShirt },
  { label: 'Women Handbag', src: IMAGES.womensHandbag },
  { label: 'Running Shoes', src: IMAGES.runningShoes },
  { label: 'Laptop Backpack', src: IMAGES.backpackLaptop },
  { label: 'Galaxy Smartphone', src: IMAGES.smartphoneGalaxy },
  { label: 'iPhone Pro', src: IMAGES.iphonePro },
  { label: 'MacBook Air', src: IMAGES.macbookAir },
  { label: 'Gaming Laptop', src: IMAGES.gamingLaptop },
  { label: 'Desktop PC', src: IMAGES.desktopPc },
  { label: 'Tablet Pro', src: IMAGES.tabletPro },
  { label: 'Sony Headphones', src: IMAGES.sonyHeadphones },
  { label: 'Mirrorless Camera', src: IMAGES.mirrorlessCamera },
  { label: 'Gaming Console', src: IMAGES.gamingConsole },
  { label: 'Smart QLED TV', src: IMAGES.smartTv },
  { label: 'Smartwatch', src: IMAGES.smartwatch },
  { label: 'Echo Dot Speaker', src: IMAGES.echoDot },
  { label: 'Air Fryer', src: IMAGES.airFryer },
  { label: 'Coffee Maker', src: IMAGES.coffeeMaker },
  { label: 'Office Chair', src: IMAGES.officeChair },
  { label: 'Books Box Set', src: IMAGES.booksBestsellers },
  { label: 'Skincare Serum', src: IMAGES.skincareSerum },
];

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  'hdfc-card': 'Credit / Debit Card',
  upi: 'UPI',
  netbanking: 'Net Banking',
  cod: 'Cash on Delivery',
};

export function AdminDashboardPage() {
  const {
    adminProfile,
    isAdminAuthenticated,
    claimAdminProfile,
    signInAsAdmin,
    changeAdminPassword,
    signOutAdmin,
    products,
    customProductIds,
    getProduct,
    orders,
    adminAddProduct,
    adminUpdateProduct,
    adminDeleteProduct,
    adminUpdateOrderStatus,
    navigate,
    goBack,
    showToast,
  } = useStore();

  // Gate form state
  const [setupName, setSetupName] = useState('Store Owner');
  const [setupEmail, setSetupEmail] = useState(DEFAULT_OWNER_ADMIN_EMAIL);
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');

  const [loginEmail, setLoginEmail] = useState(adminProfile?.email ?? DEFAULT_OWNER_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [showGatePassword, setShowGatePassword] = useState(false);
  const [gateError, setGateError] = useState<string | null>(null);
  const [gateBusy, setGateBusy] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [excludeCancelled, setExcludeCancelled] = useState(true);
  const [analyticsCategory, setAnalyticsCategory] = useState<string>('All');
  const [ledgerView, setLedgerView] = useState<'products' | 'line-items'>('products');
  const [purchasedSearch, setPurchasedSearch] = useState('');
  const [purchasedSort, setPurchasedSort] = useState<PurchasedSortKey>('revenue');

  // Add product form state
  const [showAddForm, setShowAddForm] = useState(true);
  const [prodTitle, setProdTitle] = useState('');
  const [prodShortTitle, setProdShortTitle] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('Fashion');
  const [prodSubCategory, setProdSubCategory] = useState('Dresses');
  const [prodPrice, setProdPrice] = useState('2499');
  const [prodMrp, setProdMrp] = useState('4499');
  const [prodSeller, setProdSeller] = useState('Appario Retail');
  const [prodDelivery, setProdDelivery] = useState<'today' | 'tomorrow'>('today');
  const [prodPrime, setProdPrime] = useState(true);
  const [prodChoice, setProdChoice] = useState(false);
  const [prodImage, setProdImage] = useState<string>(IMAGES.redEveningDress);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [prodBullets, setProdBullets] = useState('');
  const [prodKeywords, setProdKeywords] = useState('');
  const [productFormError, setProductFormError] = useState<string | null>(null);

  // Inventory search & inline edit state
  const [invSearch, setInvSearch] = useState('');
  const [invCategory, setInvCategory] = useState<string>('All');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editMrp, setEditMrp] = useState('');
  const [editBrand, setEditBrand] = useState('');
  const [editInStock, setEditInStock] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Change password state
  const [curAdminPwd, setCurAdminPwd] = useState('');
  const [newAdminPwd, setNewAdminPwd] = useState('');
  const [confirmNewAdminPwd, setConfirmNewAdminPwd] = useState('');
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdBusy, setPwdBusy] = useState(false);

  // ==================== ANALYTICS COMPUTATIONS ====================
  const analytics = useMemo(() => {
    const liveProductMap = new Map<string, Product>();
    for (const p of products) liveProductMap.set(p.id, p);
    const baseProductMap = new Map<string, Product>();
    for (const p of PRODUCTS) baseProductMap.set(p.id, p);

    const resolvePurchasedMeta = (it: OrderLineItem) => {
      const liveProd = liveProductMap.get(it.productId);
      const baseProd = baseProductMap.get(it.productId);
      const ref = liveProd ?? baseProd;
      return {
        productId: it.productId,
        title: it.productTitle || ref?.shortTitle || it.productId,
        brand: it.brand || ref?.brand || 'Amazon Store',
        category: (it.category || ref?.category || 'Electronics') as string,
        image: it.image || ref?.image || IMAGES.echoDot,
        existsInCatalog: Boolean(liveProd),
      };
    };

    const relevantOrders = excludeCancelled
      ? orders.filter((o) => o.status !== 'Cancelled')
      : orders;

    let grossRevenue = 0;
    let totalUnits = 0;
    let totalDiscounts = 0;
    let matchedOrderCount = 0;

    // Keep overall department totals across all relevant orders so column chart stays interactive while filtering
    const categoryMap = new Map<
      string,
      { category: string; revenue: number; units: number; orderIds: Set<string> }
    >();
    for (const cat of CATEGORIES) {
      categoryMap.set(cat, { category: cat, revenue: 0, units: 0, orderIds: new Set() });
    }

    const productMap = new Map<
      string,
      {
        productId: string;
        title: string;
        brand: string;
        category: string;
        image: string;
        units: number;
        revenue: number;
        orderIds: Set<string>;
        lastPurchasedAt: string;
        lastOrderIndex: number;
        existsInCatalog: boolean;
      }
    >();

    const allPurchaseLineItems: {
      rowKey: string;
      orderId: string;
      placedAt: string;
      status: OrderRecord['status'];
      customerName: string;
      city: string;
      paymentMethod: PaymentMethod;
      paymentSummary: string;
      productId: string;
      title: string;
      brand: string;
      category: string;
      image: string;
      variant?: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      existsInCatalog: boolean;
    }[] = [];

    const paymentMap: Record<PaymentMethod, { count: number; revenue: number }> = {
      'hdfc-card': { count: 0, revenue: 0 },
      upi: { count: 0, revenue: 0 },
      netbanking: { count: 0, revenue: 0 },
      cod: { count: 0, revenue: 0 },
    };

    const cityMap = new Map<string, CityChartRow>();

    const statusCounts: Record<OrderRecord['status'], number> = {
      Confirmed: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    };

    for (const ord of orders) {
      statusCounts[ord.status] = (statusCounts[ord.status] ?? 0) + 1;
    }

    // Build chronological trend records (orders array is newest-first, so reverse for timeline)
    const matchedChronologicalOrders: {
      orderId: string;
      placedAt: string;
      placedAtIso?: string;
      revenue: number;
      units: number;
      customerName: string;
    }[] = [];

    relevantOrders.forEach((ord, orderIndex) => {
      // Always aggregate category totals across relevant orders for the interactive column chart
      for (const it of ord.items) {
        const meta = resolvePurchasedMeta(it);
        const catEntry = categoryMap.get(meta.category) ?? {
          category: meta.category,
          revenue: 0,
          units: 0,
          orderIds: new Set<string>(),
        };
        catEntry.revenue += it.price * it.quantity;
        catEntry.units += it.quantity;
        catEntry.orderIds.add(ord.orderId);
        categoryMap.set(meta.category, catEntry);
      }

      const filteredItems = ord.items.filter((it) => {
        if (analyticsCategory === 'All') return true;
        return resolvePurchasedMeta(it).category === analyticsCategory;
      });

      if (filteredItems.length === 0) return;
      matchedOrderCount += 1;

      const orderItemsRevenue = filteredItems.reduce((s, it) => s + it.price * it.quantity, 0);
      const orderItemsUnits = filteredItems.reduce((s, it) => s + it.quantity, 0);
      const effectiveOrderRev = analyticsCategory === 'All' ? ord.total : orderItemsRevenue;

      grossRevenue += effectiveOrderRev;
      if (analyticsCategory === 'All') {
        totalDiscounts += (ord.bankDiscount || 0) + (ord.promoDiscount || 0);
      }

      matchedChronologicalOrders.push({
        orderId: ord.orderId,
        placedAt: ord.placedAt,
        placedAtIso: ord.placedAtIso,
        revenue: effectiveOrderRev,
        units: orderItemsUnits,
        customerName: ord.address.name,
      });

      paymentMap[ord.paymentMethod].count += 1;
      paymentMap[ord.paymentMethod].revenue += effectiveOrderRev;

      const cityKey = ord.address.city?.trim() || 'Unknown';
      const existingCity = cityMap.get(cityKey) ?? { city: cityKey, orders: 0, revenue: 0, units: 0 };
      existingCity.orders += 1;
      existingCity.revenue += effectiveOrderRev;
      existingCity.units += orderItemsUnits;
      cityMap.set(cityKey, existingCity);

      filteredItems.forEach((it, itemIdx) => {
        const meta = resolvePurchasedMeta(it);
        const lineRev = it.price * it.quantity;
        totalUnits += it.quantity;

        allPurchaseLineItems.push({
          rowKey: `${ord.orderId}-${it.productId}-${itemIdx}`,
          orderId: ord.orderId,
          placedAt: ord.placedAt,
          status: ord.status,
          customerName: ord.address.name,
          city: cityKey,
          paymentMethod: ord.paymentMethod,
          paymentSummary: ord.paymentSummary,
          productId: meta.productId,
          title: meta.title,
          brand: meta.brand,
          category: meta.category,
          image: meta.image,
          variant: it.variant,
          quantity: it.quantity,
          unitPrice: it.price,
          lineTotal: lineRev,
          existsInCatalog: meta.existsInCatalog,
        });

        const existingProd = productMap.get(meta.productId);
        if (existingProd) {
          existingProd.units += it.quantity;
          existingProd.revenue += lineRev;
          existingProd.orderIds.add(ord.orderId);
        } else {
          productMap.set(meta.productId, {
            productId: meta.productId,
            title: meta.title,
            brand: meta.brand,
            category: meta.category,
            image: meta.image,
            units: it.quantity,
            revenue: lineRev,
            orderIds: new Set([ord.orderId]),
            lastPurchasedAt: ord.placedAt,
            lastOrderIndex: orderIndex,
            existsInCatalog: meta.existsInCatalog,
          });
        }
      });
    });

    const avgOrderValue = matchedOrderCount > 0 ? Math.round(grossRevenue / matchedOrderCount) : 0;

    const categoryBreakdown = Array.from(categoryMap.values()).map((c) => ({
      category: c.category,
      revenue: c.revenue,
      units: c.units,
      orderCount: c.orderIds.size,
    }));

    const allPurchasedProducts: (PurchasedProductChartRow & { lastOrderIndex: number })[] = Array.from(
      productMap.values()
    )
      .map((entry) => ({
        productId: entry.productId,
        title: entry.title,
        brand: entry.brand,
        category: entry.category,
        image: entry.image,
        units: entry.units,
        revenue: entry.revenue,
        orders: entry.orderIds.size,
        avgUnitPrice: entry.units > 0 ? Math.round(entry.revenue / entry.units) : 0,
        lastPurchasedAt: entry.lastPurchasedAt,
        lastOrderIndex: entry.lastOrderIndex,
        existsInCatalog: entry.existsInCatalog,
      }))
      .sort((a, b) => b.revenue - a.revenue);

    const allCities = Array.from(cityMap.values()).sort((a, b) => b.revenue - a.revenue);

    // Build Trend Points: if orders span multiple dates, group by date; if all on same date, plot per-order progression
    const chronological = [...matchedChronologicalOrders].reverse();
    const uniqueDates = new Set(chronological.map((o) => o.placedAt));
    let trendPoints: TrendPoint[] = [];
    if (uniqueDates.size > 1) {
      const dateBucket = new Map<string, TrendPoint>();
      for (const o of chronological) {
        const existing = dateBucket.get(o.placedAt) ?? {
          key: o.placedAt,
          label: o.placedAt,
          sublabel: 'Daily total',
          revenue: 0,
          units: 0,
          orderCount: 0,
        };
        existing.revenue += o.revenue;
        existing.units += o.units;
        existing.orderCount += 1;
        dateBucket.set(o.placedAt, existing);
      }
      trendPoints = Array.from(dateBucket.values());
    } else {
      trendPoints = chronological.map((o, idx) => ({
        key: `${o.orderId}-${idx}`,
        label: `Order #${idx + 1}`,
        sublabel: `${o.placedAt} · ${o.customerName}`,
        revenue: o.revenue,
        units: o.units,
        orderCount: 1,
      }));
    }

    return {
      grossRevenue,
      totalUnits,
      totalDiscounts,
      matchedOrderCount,
      avgOrderValue,
      categoryBreakdown,
      allPurchasedProducts,
      allPurchaseLineItems,
      paymentMap,
      allCities,
      statusCounts,
      trendPoints,
    };
  }, [orders, excludeCancelled, analyticsCategory, products]);

  const filteredPurchasedProducts = useMemo(() => {
    const q = purchasedSearch.trim().toLowerCase();
    const matched = analytics.allPurchasedProducts.filter((row) => {
      if (!q) return true;
      return (
        row.title.toLowerCase().includes(q) ||
        row.brand.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q)
      );
    });
    return [...matched].sort((a, b) => {
      if (purchasedSort === 'units') return b.units - a.units || b.revenue - a.revenue;
      if (purchasedSort === 'orders') return b.orders - a.orders || b.revenue - a.revenue;
      if (purchasedSort === 'recent') return a.lastOrderIndex - b.lastOrderIndex;
      if (purchasedSort === 'name') return a.title.localeCompare(b.title);
      return b.revenue - a.revenue;
    });
  }, [analytics.allPurchasedProducts, purchasedSearch, purchasedSort]);

  const filteredPurchaseLineItems = useMemo(() => {
    const q = purchasedSearch.trim().toLowerCase();
    if (!q) return analytics.allPurchaseLineItems;
    return analytics.allPurchaseLineItems.filter(
      (row) =>
        row.title.toLowerCase().includes(q) ||
        row.brand.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.orderId.toLowerCase().includes(q) ||
        row.customerName.toLowerCase().includes(q) ||
        row.city.toLowerCase().includes(q)
    );
  }, [analytics.allPurchaseLineItems, purchasedSearch]);

  const filteredInventory = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (invCategory !== 'All' && p.category !== invCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q)
      );
    });
  }, [products, invSearch, invCategory]);

  // ==================== HANDLERS ====================
  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError(null);
    if (setupPassword !== setupConfirm) {
      setGateError('Admin passwords do not match.');
      return;
    }
    setGateBusy(true);
    try {
      const res = await claimAdminProfile({
        name: setupName,
        email: setupEmail,
        password: setupPassword,
      });
      if (!res.ok) {
        setGateError(res.error || 'Could not create admin profile.');
      } else {
        setSetupPassword('');
        setSetupConfirm('');
      }
    } finally {
      setGateBusy(false);
    }
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError(null);
    setGateBusy(true);
    try {
      const res = await signInAsAdmin(loginEmail, loginPassword);
      if (!res.ok) {
        setGateError(res.error || 'Access denied.');
      } else {
        setLoginPassword('');
      }
    } finally {
      setGateBusy(false);
    }
  };

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProductFormError(null);
    const chosenImage = customImageUrl.trim() || prodImage;
    const res = adminAddProduct({
      title: prodTitle,
      shortTitle: prodShortTitle || undefined,
      brand: prodBrand,
      category: prodCategory,
      subCategory: prodSubCategory,
      price: Number(prodPrice),
      mrp: Number(prodMrp),
      seller: prodSeller,
      deliveryDay: prodDelivery,
      isPrime: prodPrime,
      isAmazonsChoice: prodChoice,
      image: chosenImage,
      aboutBullets: prodBullets.split('\n').filter((line) => line.trim().length > 0),
      keywords: prodKeywords.split(',').filter((k) => k.trim().length > 0),
    });

    if (!res.ok) {
      setProductFormError(res.error || 'Could not add product.');
      return;
    }

    setProdTitle('');
    setProdShortTitle('');
    setProdBrand('');
    setProdPrice('2499');
    setProdMrp('4499');
    setProdBullets('');
    setProdKeywords('');
    setCustomImageUrl('');
  };

  const startEditingProduct = (p: Product) => {
    setEditingProduct(p);
    setEditTitle(p.shortTitle);
    setEditBrand(p.brand);
    setEditPrice(String(p.price));
    setEditMrp(String(p.mrp));
    setEditInStock(p.inStock);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const res = adminUpdateProduct(editingProduct.id, {
      shortTitle: editTitle.trim() || editingProduct.shortTitle,
      title: editTitle.trim() || editingProduct.title,
      brand: editBrand.trim() || editingProduct.brand,
      price: Number(editPrice),
      mrp: Number(editMrp),
      inStock: editInStock,
    });
    if (res.ok) {
      setEditingProduct(null);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Order ID',
      'Date',
      'Status',
      'Customer',
      'City',
      'Product',
      'Brand',
      'Category',
      'Variant',
      'Quantity',
      'Unit Price (INR)',
      'Line Total (INR)',
      'Payment Method',
    ];
    const rows = analytics.allPurchaseLineItems.map((it) => [
      it.orderId,
      it.placedAt,
      it.status,
      it.customerName,
      it.city,
      it.title,
      it.brand,
      it.category,
      it.variant || '',
      String(it.quantity),
      String(it.unitPrice),
      String(it.lineTotal),
      PAYMENT_LABELS[it.paymentMethod],
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amazon-in-all-purchased-products-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} purchased product records to CSV`);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    if (newAdminPwd !== confirmNewAdminPwd) {
      setPwdError('New passwords do not match.');
      return;
    }
    setPwdBusy(true);
    try {
      const res = await changeAdminPassword(curAdminPwd, newAdminPwd);
      if (!res.ok) {
        setPwdError(res.error || 'Could not update password.');
      } else {
        setCurAdminPwd('');
        setNewAdminPwd('');
        setConfirmNewAdminPwd('');
      }
    } finally {
      setPwdBusy(false);
    }
  };

  // ==================== ADMIN-ONLY ACCESS GATE ====================
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface-canvas text-light-on-surface font-body">
        <header className="bg-squid-ink text-on-squid-ink px-gutter-lg py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-1 rounded-sm border border-on-squid-ink/30 hover:border-on-squid-ink px-3 py-1.5 text-label-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Store</span>
          </button>
          <div className="flex items-baseline gap-1.5">
            <span className="font-headline text-headline-md tracking-tight">amazon</span>
            <span className="text-body-sm text-amazon-orange font-semibold">.in</span>
            <span className="ml-2 rounded-xs bg-slate-navy px-2 py-0.5 text-label-sm text-search-amber">
              Admin Portal
            </span>
          </div>
          <div className="w-24 hidden sm:block" aria-hidden="true" />
        </header>

        <main className="flex-1 flex items-center justify-center p-gutter-lg">
          <div className="w-full max-w-md bg-light-surface border border-light-outline rounded-md shadow-sm overflow-hidden">
            <div className="bg-slate-navy text-on-slate-navy px-6 py-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-headline-lg text-amazon-orange" aria-hidden="true">
                admin_panel_settings
              </span>
              <div>
                <h1 className="font-headline text-headline-md leading-tight">
                  {adminProfile ? 'Store Admin Sign In' : 'One-Time Admin Setup'}
                </h1>
                <p className="text-body-sm text-on-footer-deep">
                  {adminProfile
                    ? 'Restricted to the single authorized store administrator'
                    : 'Claim the exclusive single-owner admin account'}
                </p>
              </div>
            </div>

            <div className="p-6 flex flex-col gap-4">
              {gateError && (
                <div
                  role="alert"
                  className="border border-deal-red rounded-sm p-3 bg-light-surface flex items-start gap-2 text-body-sm text-deal-red"
                >
                  <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                    gpp_bad
                  </span>
                  <span>{gateError}</span>
                </div>
              )}

              {!adminProfile ? (
                <form onSubmit={handleClaimAdmin} className="flex flex-col gap-4" noValidate>
                  <div className="rounded-sm bg-light-surface-tint border border-light-outline p-3 text-body-sm text-light-on-surface-muted">
                    Only <strong className="text-light-on-surface">one Admin profile</strong> can be created for this
                    store. Once claimed, Admin Setup locks permanently and only this account can manage products or view
                    purchase analytics.
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="admin-setup-name" className="font-title text-label-sm">
                      Admin Full Name
                    </label>
                    <input
                      id="admin-setup-name"
                      type="text"
                      value={setupName}
                      onChange={(e) => setSetupName(e.target.value)}
                      required
                      className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md focus:border-link-teal focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="admin-setup-email" className="font-title text-label-sm">
                      Exclusive Admin Email
                    </label>
                    <input
                      id="admin-setup-email"
                      type="email"
                      value={setupEmail}
                      onChange={(e) => setSetupEmail(e.target.value)}
                      required
                      className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md focus:border-link-teal focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="admin-setup-pwd" className="font-title text-label-sm">
                      Create Strong Admin Password
                    </label>
                    <div className="relative">
                      <input
                        id="admin-setup-pwd"
                        type={showGatePassword ? 'text' : 'password'}
                        value={setupPassword}
                        onChange={(e) => setSetupPassword(e.target.value)}
                        placeholder="Min 8 chars (letters + numbers)"
                        required
                        className="w-full rounded-sm border border-light-outline-strong px-3 py-2 pr-10 text-body-md focus:border-link-teal focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowGatePassword((v) => !v)}
                        aria-label="Toggle password visibility"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-muted cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {showGatePassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="admin-setup-confirm" className="font-title text-label-sm">
                      Confirm Admin Password
                    </label>
                    <input
                      id="admin-setup-confirm"
                      type={showGatePassword ? 'text' : 'password'}
                      value={setupConfirm}
                      onChange={(e) => setSetupConfirm(e.target.value)}
                      placeholder="Re-enter admin password"
                      required
                      className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md focus:border-link-teal focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={gateBusy}
                    className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg py-2.5 shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {gateBusy ? 'Securing Admin Profile...' : 'Claim Exclusive Admin Profile'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleAdminSignIn} className="flex flex-col gap-4" noValidate>
                  <div className="rounded-sm bg-light-surface-tint border border-light-outline p-3 flex items-center gap-2 text-body-sm text-light-on-surface-muted">
                    <span className="material-symbols-outlined text-title-md text-link-teal shrink-0" aria-hidden="true">
                      verified_user
                    </span>
                    <span>
                      Single Admin Lock Active · Only{' '}
                      <strong className="text-light-on-surface">{adminProfile.email}</strong> can sign in here.
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="admin-login-email" className="font-title text-label-sm">
                      Admin Email
                    </label>
                    <input
                      id="admin-login-email"
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md focus:border-link-teal focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="admin-login-pwd" className="font-title text-label-sm">
                      Admin Password
                    </label>
                    <div className="relative">
                      <input
                        id="admin-login-pwd"
                        type={showGatePassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                        className="w-full rounded-sm border border-light-outline-strong px-3 py-2 pr-10 text-body-md focus:border-link-teal focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowGatePassword((v) => !v)}
                        aria-label="Toggle password visibility"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-muted cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {showGatePassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={gateBusy}
                    className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg py-2.5 shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {gateBusy ? 'Verifying...' : 'Unlock Admin Dashboard'}
                  </button>
                </form>
              )}

              <div className="border-t border-light-outline pt-3 flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-muted">Shopping as a customer?</span>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="text-link-teal hover:underline font-medium cursor-pointer"
                >
                  Return to Amazon.in ›
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ==================== AUTHENTICATED ADMIN DASHBOARD ====================
  const liveDiscountPreview =
    Number(prodMrp) > Number(prodPrice) && Number(prodPrice) > 0
      ? Math.round(((Number(prodMrp) - Number(prodPrice)) / Number(prodMrp)) * 100)
      : 0;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface-canvas text-light-on-surface font-body">
      {/* Admin Top Header */}
      <header className="bg-squid-ink text-on-squid-ink sticky top-0 z-30 border-b border-on-squid-ink/10">
        <div className="max-w-[1500px] mx-auto px-gutter-lg py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-baseline gap-0.5 cursor-pointer"
            >
              <span className="font-headline text-headline-lg tracking-tight">amazon</span>
              <span className="text-body-sm text-amazon-orange font-semibold">.in</span>
            </button>
            <span className="rounded-xs bg-amazon-orange text-squid-ink font-title text-label-sm px-2 py-0.5">
              ADMIN CONSOLE
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-body-sm">
            <div className="hidden sm:flex items-center gap-1.5 bg-slate-navy px-3 py-1.5 rounded-sm">
              <span className="material-symbols-outlined text-title-sm text-amazon-orange" aria-hidden="true">
                verified_user
              </span>
              <span className="font-medium text-on-slate-navy">{adminProfile?.name}</span>
              <span className="text-on-footer-deep">({adminProfile?.email})</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="rounded-sm border border-on-squid-ink/30 hover:border-on-squid-ink px-3 py-1.5 text-label-sm cursor-pointer"
            >
              View Storefront
            </button>
            <button
              type="button"
              onClick={signOutAdmin}
              className="inline-flex items-center gap-1 rounded-sm bg-deal-red/90 hover:bg-deal-red text-on-deal-red px-3 py-1.5 font-label text-label-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                lock
              </span>
              <span>Lock Admin</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="bg-slate-navy text-on-slate-navy">
          <div className="max-w-[1500px] mx-auto px-gutter-lg flex items-center gap-1 overflow-x-auto">
            {[
              { id: 'analytics' as const, label: 'Purchase Analytics', icon: 'monitoring' },
              { id: 'products' as const, label: `Manage Products (${products.length})`, icon: 'inventory_2' },
              { id: 'orders' as const, label: `Customer Orders (${orders.length})`, icon: 'local_shipping' },
              { id: 'security' as const, label: 'Admin Profile', icon: 'shield_person' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-label-md border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border-amazon-orange text-search-amber font-semibold'
                      : 'border-transparent text-on-slate-navy/85 hover:text-on-slate-navy'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-[1500px] w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
        {/* ==================== TAB 1: PURCHASE ANALYTICS ==================== */}
        {activeTab === 'analytics' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Purchase &amp; Revenue Analytics
                </h1>
                <p className="text-body-sm text-light-on-surface-muted">
                  Interactive graphs and complete product-level analysis of every purchase placed on Amazon.in
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Filter analytics by category"
                  value={analyticsCategory}
                  onChange={(e) => setAnalyticsCategory(e.target.value)}
                  className="rounded-sm border border-light-outline-strong bg-light-surface px-3 py-1.5 text-body-sm cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-1.5 bg-light-surface border border-light-outline px-3 py-1.5 rounded-sm text-body-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={excludeCancelled}
                    onChange={(e) => setExcludeCancelled(e.target.checked)}
                    className="rounded-xs border-light-outline-strong text-link-teal"
                  />
                  <span>Exclude Cancelled</span>
                </label>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={analytics.allPurchaseLineItems.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-light-outline-strong bg-light-surface hover:bg-light-surface-tint px-3 py-1.5 text-label-sm font-medium whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    download
                  </span>
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {orders.length === 0 && (
              <div className="bg-light-surface border border-amazon-orange/50 rounded-md p-gutter-lg flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-headline-md text-amazon-orange shrink-0" aria-hidden="true">
                    insights
                  </span>
                  <div>
                    <h2 className="font-title text-title-md text-light-on-surface">
                      No purchases recorded yet
                    </h2>
                    <p className="text-body-sm text-light-on-surface-muted">
                      Every product purchased through Cart or Buy Now is plotted automatically across the trend,
                      category, payment, and full purchased-products graphs below.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md px-5 py-2 whitespace-nowrap cursor-pointer"
                >
                  Go to Storefront
                </button>
              </div>
            )}

            {/* KPI Summary Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
              {[
                {
                  label: 'Gross Purchase Revenue',
                  value: formatINR(analytics.grossRevenue),
                  sub: `${analytics.matchedOrderCount} qualifying orders`,
                  icon: 'currency_rupee',
                  accent: 'text-success',
                },
                {
                  label: 'Total Units Purchased',
                  value: analytics.totalUnits.toLocaleString('en-IN'),
                  sub: `${analytics.allPurchasedProducts.length} unique products bought`,
                  icon: 'shopping_bag',
                  accent: 'text-link-teal',
                },
                {
                  label: 'Average Order Value',
                  value: formatINR(analytics.avgOrderValue),
                  sub: 'Per completed checkout',
                  icon: 'receipt_long',
                  accent: 'text-amazon-orange',
                },
                {
                  label: 'Discounts Granted',
                  value: formatINR(analytics.totalDiscounts),
                  sub: 'Bank + Promo savings',
                  icon: 'local_offer',
                  accent: 'text-deal-red',
                },
                {
                  label: 'Catalog Health',
                  value: `${products.filter((p) => p.inStock).length}/${products.length}`,
                  sub: `${customProductIds.length} added by Admin`,
                  icon: 'inventory_2',
                  accent: 'text-slate-navy',
                },
              ].map((kpi) => (
                <article
                  key={kpi.label}
                  className="bg-light-surface border border-light-outline rounded-md p-gutter-lg flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-label-sm text-light-on-surface-muted">{kpi.label}</span>
                    <span className={`material-symbols-outlined text-title-lg ${kpi.accent}`} aria-hidden="true">
                      {kpi.icon}
                    </span>
                  </div>
                  <div className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                    {kpi.value}
                  </div>
                  <div className="text-body-sm text-light-on-surface-muted">{kpi.sub}</div>
                </article>
              ))}
            </section>

            {/* Row 1 Graphs: Purchase Trend Area Chart + Payment Donut Graph */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
              <div className="lg:col-span-7">
                <PurchaseTrendAreaChart points={analytics.trendPoints} />
              </div>
              <div className="lg:col-span-5">
                <PaymentShareDonutChart
                  paymentMap={analytics.paymentMap}
                  totalOrders={analytics.matchedOrderCount}
                  totalRevenue={analytics.grossRevenue}
                  statusCounts={analytics.statusCounts}
                />
              </div>
            </div>

            {/* Row 2 Graphs: Department Column Graph + Regional City Demand Graph */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
              <div className="lg:col-span-8">
                <CategoryRevenueColumnChart
                  data={analytics.categoryBreakdown}
                  selectedCategory={analyticsCategory}
                  onSelectCategory={(cat) => setAnalyticsCategory(cat)}
                />
              </div>
              <div className="lg:col-span-4">
                <CityDemandBarChart cities={analytics.allCities} />
              </div>
            </div>

            {/* Row 3 Graph: All Purchased Products Horizontal Bar Graph (No 10-item cap) */}
            <PurchasedProductsBarChart
              products={analytics.allPurchasedProducts}
              onInspectProduct={(productId, exists) => {
                if (exists) {
                  navigate('product', { productId });
                }
              }}
            />

            {/* Row 4: Complete All Purchased Products & Individual Line-Item Ledger */}
            <section className="bg-light-surface border border-light-outline rounded-md p-gutter-xl flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    Complete Purchased Products Analysis
                  </h2>
                  <p className="text-body-sm text-light-on-surface-muted">
                    Every purchased product and every individual checkout line item across all orders
                  </p>
                </div>

                {/* Segmented View Toggle */}
                <div className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-subtle border border-light-outline">
                  <button
                    type="button"
                    onClick={() => setLedgerView('products')}
                    className={`px-3 py-1.5 rounded-sm text-label-sm font-medium whitespace-nowrap cursor-pointer ${
                      ledgerView === 'products'
                        ? 'bg-light-surface text-light-on-surface shadow-xs'
                        : 'text-light-on-surface-muted hover:text-light-on-surface'
                    }`}
                  >
                    All Purchased Products ({analytics.allPurchasedProducts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLedgerView('line-items')}
                    className={`px-3 py-1.5 rounded-sm text-label-sm font-medium whitespace-nowrap cursor-pointer ${
                      ledgerView === 'line-items'
                        ? 'bg-light-surface text-light-on-surface shadow-xs'
                        : 'text-light-on-surface-muted hover:text-light-on-surface'
                    }`}
                  >
                    Every Purchase Line Item ({analytics.allPurchaseLineItems.length})
                  </button>
                </div>
              </div>

              {/* Filter & Sort Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <span
                    className="material-symbols-outlined text-title-md text-light-on-surface-muted absolute left-2.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={purchasedSearch}
                    onChange={(e) => setPurchasedSearch(e.target.value)}
                    placeholder={
                      ledgerView === 'products'
                        ? 'Filter purchased products by name, brand, or category...'
                        : 'Filter by product, order ID, customer, or city...'
                    }
                    className="w-full rounded-sm border border-light-outline-strong bg-light-surface pl-9 pr-3 py-1.5 text-body-sm focus:border-link-teal focus:outline-none"
                  />
                </div>

                {ledgerView === 'products' && (
                  <div className="flex items-center gap-2 text-body-sm">
                    <label htmlFor="purchased-sort" className="text-light-on-surface-muted whitespace-nowrap">
                      Sort by:
                    </label>
                    <select
                      id="purchased-sort"
                      value={purchasedSort}
                      onChange={(e) => setPurchasedSort(e.target.value as PurchasedSortKey)}
                      className="rounded-sm border border-light-outline-strong bg-light-surface px-2.5 py-1.5 text-body-sm cursor-pointer"
                    >
                      <option value="revenue">Revenue: High to Low</option>
                      <option value="units">Units Sold: High to Low</option>
                      <option value="orders">Most Orders</option>
                      <option value="recent">Most Recently Purchased</option>
                      <option value="name">Product Name (A–Z)</option>
                    </select>
                  </div>
                )}
              </div>

              {ledgerView === 'products' ? (
                filteredPurchasedProducts.length === 0 ? (
                  <p className="text-body-sm text-light-on-surface-muted py-8 text-center">
                    {analytics.allPurchasedProducts.length === 0
                      ? 'Every product purchased by customers will appear here with full sales metrics.'
                      : 'No purchased products match your search filter.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-body-sm">
                      <thead>
                        <tr className="border-b border-light-outline text-light-on-surface-muted text-label-sm">
                          <th className="py-2.5 pr-3">Product</th>
                          <th className="py-2.5 px-2">Category</th>
                          <th className="py-2.5 px-2 text-right">Orders</th>
                          <th className="py-2.5 px-2 text-right">Units Sold</th>
                          <th className="py-2.5 px-2 text-right">Avg Price</th>
                          <th className="py-2.5 px-2 text-right">Revenue Share</th>
                          <th className="py-2.5 px-2 text-right">Total Revenue</th>
                          <th className="py-2.5 pl-2 text-right">Last Purchased</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPurchasedProducts.map((row) => {
                          const sharePct =
                            analytics.grossRevenue > 0
                              ? Math.round((row.revenue / analytics.grossRevenue) * 100)
                              : 0;
                          return (
                            <tr
                              key={row.productId}
                              className="border-b border-light-outline/60 last:border-b-0 hover:bg-light-surface-subtle/60"
                            >
                              <td className="py-2.5 pr-3 min-w-[240px]">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-10 h-10 bg-light-surface-subtle p-1 rounded-xs shrink-0">
                                    <ProductImage src={row.image} alt={row.title} />
                                  </div>
                                  <div className="min-w-0">
                                    {row.existsInCatalog ? (
                                      <button
                                        type="button"
                                        onClick={() => navigate('product', { productId: row.productId })}
                                        className="font-medium text-light-on-surface hover:text-link-teal text-left line-clamp-1 cursor-pointer"
                                      >
                                        {row.title}
                                      </button>
                                    ) : (
                                      <span className="font-medium text-light-on-surface line-clamp-1">
                                        {row.title}
                                      </span>
                                    )}
                                    <div className="text-[12px] text-light-on-surface-muted">
                                      {row.brand}
                                      {!row.existsInCatalog ? ' · Archived from catalog' : ''}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-2.5 px-2 text-light-on-surface-muted whitespace-nowrap">
                                {row.category}
                              </td>
                              <td className="py-2.5 px-2 text-right tabular-nums">{row.orders}</td>
                              <td className="py-2.5 px-2 text-right font-title tabular-nums">{row.units}</td>
                              <td className="py-2.5 px-2 text-right tabular-nums text-light-on-surface-muted">
                                {formatINR(row.avgUnitPrice)}
                              </td>
                              <td className="py-2.5 px-2 text-right tabular-nums">
                                <div className="inline-flex items-center justify-end gap-2">
                                  <div className="w-14 h-1.5 rounded-xs bg-light-surface-subtle overflow-hidden">
                                    <div
                                      className="h-full bg-link-teal"
                                      style={{ width: `${Math.max(4, sharePct)}%` }}
                                    />
                                  </div>
                                  <span>{sharePct}%</span>
                                </div>
                              </td>
                              <td className="py-2.5 px-2 text-right font-headline text-light-on-surface tabular-nums">
                                {formatINR(row.revenue)}
                              </td>
                              <td className="py-2.5 pl-2 text-right text-light-on-surface-muted whitespace-nowrap tabular-nums">
                                {row.lastPurchasedAt}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
              ) : filteredPurchaseLineItems.length === 0 ? (
                <p className="text-body-sm text-light-on-surface-muted py-8 text-center">
                  {analytics.allPurchaseLineItems.length === 0
                    ? 'Individual product purchase transactions will appear here once orders are placed.'
                    : 'No purchase line items match your search filter.'}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-body-sm">
                    <thead>
                      <tr className="border-b border-light-outline text-light-on-surface-muted text-label-sm">
                        <th className="py-2.5 pr-3">Product</th>
                        <th className="py-2.5 px-2">Order ID &amp; Date</th>
                        <th className="py-2.5 px-2">Customer &amp; City</th>
                        <th className="py-2.5 px-2">Payment</th>
                        <th className="py-2.5 px-2 text-right">Qty</th>
                        <th className="py-2.5 px-2 text-right">Line Total</th>
                        <th className="py-2.5 pl-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPurchaseLineItems.map((it) => (
                        <tr
                          key={it.rowKey}
                          className="border-b border-light-outline/60 last:border-b-0 hover:bg-light-surface-subtle/60"
                        >
                          <td className="py-2.5 pr-3 min-w-[230px]">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 bg-light-surface-subtle p-1 rounded-xs shrink-0">
                                <ProductImage src={it.image} alt={it.title} />
                              </div>
                              <div className="min-w-0">
                                <div className="font-medium text-light-on-surface line-clamp-1">{it.title}</div>
                                <div className="text-[12px] text-light-on-surface-muted">
                                  {it.category}
                                  {it.variant ? ` · ${it.variant}` : ''}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 whitespace-nowrap tabular-nums">
                            <div className="font-mono text-[12px] text-light-on-surface">{it.orderId}</div>
                            <div className="text-[12px] text-light-on-surface-muted">{it.placedAt}</div>
                          </td>
                          <td className="py-2.5 px-2 whitespace-nowrap">
                            <div className="text-light-on-surface">{it.customerName}</div>
                            <div className="text-[12px] text-light-on-surface-muted">{it.city}</div>
                          </td>
                          <td className="py-2.5 px-2 text-light-on-surface-muted whitespace-nowrap">
                            {PAYMENT_LABELS[it.paymentMethod]}
                          </td>
                          <td className="py-2.5 px-2 text-right font-title tabular-nums">
                            {it.quantity} × {formatINR(it.unitPrice)}
                          </td>
                          <td className="py-2.5 px-2 text-right font-headline text-light-on-surface tabular-nums">
                            {formatINR(it.lineTotal)}
                          </td>
                          <td className="py-2.5 pl-2 text-right whitespace-nowrap font-medium">
                            <span
                              className={
                                it.status === 'Delivered'
                                  ? 'text-success'
                                  : it.status === 'Cancelled'
                                    ? 'text-deal-red'
                                    : it.status === 'Shipped'
                                      ? 'text-amazon-orange'
                                      : 'text-link-teal'
                              }
                            >
                              {it.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {/* ==================== TAB 2: ADD & MANAGE PRODUCTS ==================== */}
        {activeTab === 'products' && (
          <div className="flex flex-col gap-gutter-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Product Catalog Manager
                </h1>
                <p className="text-body-sm text-light-on-surface-muted">
                  Add new products, update pricing or stock, and manage items live across Amazon.in
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md px-5 py-2 shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {showAddForm ? 'expand_less' : 'add_circle'}
                </span>
                <span>{showAddForm ? 'Hide Add Product Form' : 'Add New Product'}</span>
              </button>
            </div>

            {/* Add New Product Form */}
            {showAddForm && (
              <section className="bg-light-surface border border-light-outline rounded-md p-gutter-xl">
                <h2 className="font-headline text-headline-md text-light-on-surface mb-4">
                  Publish a New Product to Storefront
                </h2>

                {productFormError && (
                  <div
                    role="alert"
                    className="mb-4 border border-deal-red rounded-sm p-3 text-body-sm text-deal-red flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      error
                    </span>
                    <span>{productFormError}</span>
                  </div>
                )}

                <form onSubmit={handleAddProductSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
                  <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2 flex flex-col gap-1">
                      <label htmlFor="adm-prod-title" className="font-title text-label-sm">
                        Full Product Title *
                      </label>
                      <input
                        id="adm-prod-title"
                        type="text"
                        required
                        value={prodTitle}
                        onChange={(e) => setProdTitle(e.target.value)}
                        placeholder="e.g., Zara Women's Emerald Silk Pleated Midi Party Dress"
                        className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md focus:border-link-teal focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor="adm-prod-short" className="font-title text-label-sm">
                        Short Card Title (optional)
                      </label>
                      <input
                        id="adm-prod-short"
                        type="text"
                        value={prodShortTitle}
                        onChange={(e) => setProdShortTitle(e.target.value)}
                        placeholder="Auto-filled from full title if blank"
                        className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md focus:border-link-teal focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor="adm-prod-brand" className="font-title text-label-sm">
                        Brand Name *
                      </label>
                      <input
                        id="adm-prod-brand"
                        type="text"
                        required
                        value={prodBrand}
                        onChange={(e) => setProdBrand(e.target.value)}
                        placeholder="e.g., Zara, Samsung, Apple, Manyavar"
                        className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md focus:border-link-teal focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor="adm-prod-cat" className="font-title text-label-sm">
                        Department / Category *
                      </label>
                      <select
                        id="adm-prod-cat"
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                        className="rounded-sm border border-light-outline-strong bg-light-surface px-3 py-2 text-body-md cursor-pointer"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor="adm-prod-subcat" className="font-title text-label-sm">
                        Sub-Category *
                      </label>
                      <input
                        id="adm-prod-subcat"
                        type="text"
                        required
                        value={prodSubCategory}
                        onChange={(e) => setProdSubCategory(e.target.value)}
                        placeholder="e.g., Dresses, Men's Dresses, Smartphones, Laptops"
                        className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md focus:border-link-teal focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor="adm-prod-price" className="font-title text-label-sm">
                        Selling Price (₹) *
                      </label>
                      <input
                        id="adm-prod-price"
                        type="number"
                        min={1}
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md tabular-nums focus:border-link-teal focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <label htmlFor="adm-prod-mrp" className="font-title text-label-sm">
                          MRP (₹) *
                        </label>
                        {liveDiscountPreview > 0 && (
                          <span className="text-label-sm text-deal-red font-semibold">
                            {liveDiscountPreview}% off
                          </span>
                        )}
                      </div>
                      <input
                        id="adm-prod-mrp"
                        type="number"
                        min={1}
                        required
                        value={prodMrp}
                        onChange={(e) => setProdMrp(e.target.value)}
                        className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md tabular-nums focus:border-link-teal focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor="adm-prod-seller" className="font-title text-label-sm">
                        Seller Name
                      </label>
                      <input
                        id="adm-prod-seller"
                        type="text"
                        value={prodSeller}
                        onChange={(e) => setProdSeller(e.target.value)}
                        className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md focus:border-link-teal focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor="adm-prod-delivery" className="font-title text-label-sm">
                        Delivery Speed
                      </label>
                      <select
                        id="adm-prod-delivery"
                        value={prodDelivery}
                        onChange={(e) => setProdDelivery(e.target.value as 'today' | 'tomorrow')}
                        className="rounded-sm border border-light-outline-strong bg-light-surface px-3 py-2 text-body-md cursor-pointer"
                      >
                        <option value="today">Get It Today</option>
                        <option value="tomorrow">Tomorrow Delivery</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2 flex flex-wrap items-center gap-5 pt-1">
                      <label className="inline-flex items-center gap-2 text-body-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={prodPrime}
                          onChange={(e) => setProdPrime(e.target.checked)}
                          className="rounded-xs border-light-outline-strong text-link-teal"
                        />
                        <span className="font-title text-prime-blue">Prime Eligible</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-body-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={prodChoice}
                          onChange={(e) => setProdChoice(e.target.checked)}
                          className="rounded-xs border-light-outline-strong text-link-teal"
                        />
                        <span>Amazon&apos;s Choice Badge</span>
                      </label>
                    </div>

                    <div className="sm:col-span-2 flex flex-col gap-1">
                      <label htmlFor="adm-prod-bullets" className="font-title text-label-sm">
                        Key Product Highlights (one per line)
                      </label>
                      <textarea
                        id="adm-prod-bullets"
                        rows={3}
                        value={prodBullets}
                        onChange={(e) => setProdBullets(e.target.value)}
                        placeholder="100% pure breathable fabric&#10;Available in sizes S to XXL with free 10-day exchange"
                        className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-sm focus:border-link-teal focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2 flex flex-col gap-1">
                      <label htmlFor="adm-prod-keywords" className="font-title text-label-sm">
                        Search Keywords (comma-separated)
                      </label>
                      <input
                        id="adm-prod-keywords"
                        type="text"
                        value={prodKeywords}
                        onChange={(e) => setProdKeywords(e.target.value)}
                        placeholder="dress, party, silk, women, festive"
                        className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-sm focus:border-link-teal focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Image Picker Column */}
                  <div className="lg:col-span-4 flex flex-col gap-3">
                    <span className="font-title text-label-sm">Product Photo Preview</span>
                    <div className="bg-light-surface-subtle border border-light-outline rounded-md aspect-square max-h-56 p-4 flex items-center justify-center">
                      <ProductImage
                        src={customImageUrl.trim() || prodImage}
                        alt="New product preview"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor="adm-custom-img" className="font-title text-label-sm">
                        Or Paste Custom HTTPS Image URL
                      </label>
                      <input
                        id="adm-custom-img"
                        type="url"
                        value={customImageUrl}
                        onChange={(e) => setCustomImageUrl(e.target.value)}
                        placeholder="https://example.com/product.jpg"
                        className="rounded-sm border border-light-outline-strong px-3 py-1.5 text-body-sm focus:border-link-teal focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="font-title text-label-sm text-light-on-surface-muted">
                        Studio Image Presets
                      </span>
                      <div className="grid grid-cols-5 gap-1.5 max-h-40 overflow-y-auto p-1 border border-light-outline rounded-sm bg-light-surface-subtle">
                        {STUDIO_IMAGE_PRESETS.map((preset) => {
                          const selected = !customImageUrl.trim() && prodImage === preset.src;
                          return (
                            <button
                              key={preset.label}
                              type="button"
                              title={preset.label}
                              onClick={() => {
                                setCustomImageUrl('');
                                setProdImage(preset.src);
                              }}
                              className={`aspect-square p-1 bg-light-surface rounded-xs border cursor-pointer ${
                                selected ? 'border-amazon-orange ring-2 ring-amazon-orange/40' : 'border-light-outline'
                              }`}
                            >
                              <ProductImage src={preset.src} alt={preset.label} />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="mt-auto w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg py-2.5 shadow-sm cursor-pointer"
                    >
                      Publish Product to Store
                    </button>
                  </div>
                </form>
              </section>
            )}

            {/* Edit Product Modal */}
            {editingProduct && (
              <div
                className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
                onClick={() => setEditingProduct(null)}
              >
                <div
                  className="bg-light-surface border border-light-outline rounded-md w-full max-w-md overflow-hidden shadow-xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="bg-light-surface-tint px-5 py-3.5 border-b border-light-outline flex items-center justify-between">
                    <h3 className="font-title text-title-md">Edit Product</h3>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="text-light-on-surface-muted hover:text-light-on-surface cursor-pointer"
                    >
                      <span className="material-symbols-outlined" aria-hidden="true">close</span>
                    </button>
                  </div>
                  <form onSubmit={handleSaveEdit} className="p-5 flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="font-title text-label-sm">Product Title</label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        required
                        className="rounded-sm border border-light-outline-strong px-3 py-1.5 text-body-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-title text-label-sm">Brand</label>
                      <input
                        type="text"
                        value={editBrand}
                        onChange={(e) => setEditBrand(e.target.value)}
                        required
                        className="rounded-sm border border-light-outline-strong px-3 py-1.5 text-body-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="font-title text-label-sm">Price (₹)</label>
                        <input
                          type="number"
                          min={1}
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          required
                          className="rounded-sm border border-light-outline-strong px-3 py-1.5 text-body-sm tabular-nums"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="font-title text-label-sm">MRP (₹)</label>
                        <input
                          type="number"
                          min={1}
                          value={editMrp}
                          onChange={(e) => setEditMrp(e.target.value)}
                          required
                          className="rounded-sm border border-light-outline-strong px-3 py-1.5 text-body-sm tabular-nums"
                        />
                      </div>
                    </div>
                    <label className="inline-flex items-center gap-2 text-body-sm pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editInStock}
                        onChange={(e) => setEditInStock(e.target.checked)}
                        className="rounded-xs border-light-outline-strong text-link-teal"
                      />
                      <span>In Stock on Storefront</span>
                    </label>
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="rounded-md border border-light-outline-strong px-4 py-1.5 text-label-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-sm px-5 py-1.5 cursor-pointer"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Catalog Inventory Table */}
            <section className="bg-light-surface border border-light-outline rounded-md p-gutter-xl flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Live Store Inventory ({filteredInventory.length})
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="search"
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="Filter by product or brand..."
                    className="rounded-sm border border-light-outline-strong px-3 py-1.5 text-body-sm w-56"
                  />
                  <select
                    value={invCategory}
                    onChange={(e) => setInvCategory(e.target.value)}
                    className="rounded-sm border border-light-outline-strong bg-light-surface px-3 py-1.5 text-body-sm cursor-pointer"
                  >
                    <option value="All">All Categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-body-sm">
                  <thead>
                    <tr className="border-b border-light-outline text-light-on-surface-muted text-label-sm">
                      <th className="py-2 pr-3">Product</th>
                      <th className="py-2 px-2">Category</th>
                      <th className="py-2 px-2 text-right">Price</th>
                      <th className="py-2 px-2 text-center">Stock</th>
                      <th className="py-2 pl-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInventory.map((p) => {
                      const isCustom = customProductIds.includes(p.id);
                      return (
                        <tr
                          key={p.id}
                          className="border-b border-light-outline/60 last:border-b-0 hover:bg-light-surface-subtle/50"
                        >
                          <td className="py-2.5 pr-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-11 h-11 bg-light-surface-subtle p-1 rounded-xs shrink-0">
                                <ProductImage src={p.image} alt={p.shortTitle} />
                              </div>
                              <div className="min-w-0">
                                <div className="font-medium text-light-on-surface line-clamp-1 flex items-center gap-1.5">
                                  <span>{p.shortTitle}</span>
                                  {isCustom && (
                                    <span className="rounded-xs bg-amazon-orange/20 text-squid-ink px-1.5 py-0.5 text-[11px] font-semibold">
                                      Admin Added
                                    </span>
                                  )}
                                </div>
                                <div className="text-label-sm text-light-on-surface-muted">
                                  {p.brand} · {p.subCategory}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-light-on-surface-muted whitespace-nowrap">
                            {p.category}
                          </td>
                          <td className="py-2.5 px-2 text-right tabular-nums whitespace-nowrap">
                            <div className="font-headline text-light-on-surface">{formatINR(p.price)}</div>
                            {p.mrp > p.price && (
                              <div className="text-label-sm text-light-on-surface-muted line-through">
                                {formatINR(p.mrp)}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-2 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => adminUpdateProduct(p.id, { inStock: !p.inStock })}
                              className={`rounded-full px-2.5 py-0.5 text-label-sm font-medium cursor-pointer ${
                                p.inStock
                                  ? 'bg-success/15 text-success'
                                  : 'bg-deal-red/15 text-deal-red'
                              }`}
                            >
                              {p.inStock ? 'In Stock' : 'Out of Stock'}
                            </button>
                          </td>
                          <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => navigate('product', { productId: p.id })}
                                className="text-link-teal hover:underline cursor-pointer"
                              >
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditingProduct(p)}
                                className="text-light-on-surface hover:text-link-teal font-medium cursor-pointer"
                              >
                                Edit
                              </button>
                              {confirmDeleteId === p.id ? (
                                <span className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      adminDeleteProduct(p.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="text-deal-red font-semibold hover:underline cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="text-light-on-surface-muted hover:underline cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(p.id)}
                                  className="text-deal-red hover:underline cursor-pointer"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ==================== TAB 3: CUSTOMER ORDERS ==================== */}
        {activeTab === 'orders' && (
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Customer Orders &amp; Fulfillment
                </h1>
                <p className="text-body-sm text-light-on-surface-muted">
                  Inspect every purchase made on the website and update delivery status
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={orders.length === 0}
                className="inline-flex items-center gap-1.5 rounded-sm border border-light-outline-strong bg-light-surface hover:bg-light-surface-tint px-3 py-1.5 text-label-sm font-medium cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  download
                </span>
                <span>Export Orders CSV</span>
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="bg-light-surface border border-light-outline rounded-md p-10 text-center flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-display-lg text-light-on-surface-muted" aria-hidden="true">
                  package_2
                </span>
                <p className="text-body-md text-light-on-surface-muted">
                  No customer orders have been placed yet.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {orders.map((ord) => (
                  <article
                    key={ord.orderId}
                    className="bg-light-surface border border-light-outline rounded-md overflow-hidden"
                  >
                    <div className="bg-light-surface-subtle px-4 py-3 border-b border-light-outline flex flex-wrap items-center justify-between gap-3 text-body-sm">
                      <div className="flex flex-wrap items-center gap-5">
                        <div>
                          <div className="text-label-sm text-light-on-surface-muted">ORDER #</div>
                          <div className="font-mono font-semibold text-light-on-surface">{ord.orderId}</div>
                        </div>
                        <div>
                          <div className="text-label-sm text-light-on-surface-muted">DATE</div>
                          <div>{ord.placedAt}</div>
                        </div>
                        <div>
                          <div className="text-label-sm text-light-on-surface-muted">CUSTOMER</div>
                          <div className="font-medium">
                            {ord.address.name} · {ord.address.city} {ord.address.pincode}
                          </div>
                        </div>
                        <div>
                          <div className="text-label-sm text-light-on-surface-muted">PAYMENT</div>
                          <div>{ord.paymentSummary}</div>
                        </div>
                        <div>
                          <div className="text-label-sm text-light-on-surface-muted">TOTAL</div>
                          <div className="font-headline text-title-sm tabular-nums">
                            {formatINR(ord.total, true)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <label htmlFor={`status-${ord.orderId}`} className="text-label-sm text-light-on-surface-muted">
                          Status:
                        </label>
                        <select
                          id={`status-${ord.orderId}`}
                          value={ord.status}
                          onChange={(e) =>
                            adminUpdateOrderStatus(ord.orderId, e.target.value as OrderRecord['status'])
                          }
                          className="rounded-sm border border-light-outline-strong bg-light-surface px-2.5 py-1 text-body-sm font-medium cursor-pointer"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    <div className="p-4 flex flex-col gap-2.5">
                      {ord.items.map((it) => {
                        const prod = getProduct(it.productId);
                        return (
                          <div key={`${ord.orderId}-${it.productId}`} className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-11 h-11 bg-light-surface-subtle p-1 rounded-xs shrink-0">
                                <ProductImage src={prod.image} alt={prod.shortTitle} />
                              </div>
                              <div className="min-w-0">
                                <div className="font-medium text-body-sm text-light-on-surface truncate">
                                  {prod.shortTitle}
                                </div>
                                <div className="text-label-sm text-light-on-surface-muted">
                                  {prod.category} · Qty: {it.quantity}
                                  {it.variant ? ` · ${it.variant}` : ''}
                                </div>
                              </div>
                            </div>
                            <div className="font-title text-body-sm tabular-nums shrink-0">
                              {formatINR(it.price * it.quantity)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==================== TAB 4: SINGLE ADMIN SECURITY PROFILE ==================== */}
        {activeTab === 'security' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <div className="bg-light-surface border border-light-outline rounded-md p-gutter-xl flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-headline-md text-link-teal" aria-hidden="true">
                  verified_user
                </span>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Exclusive Single-Admin Profile
                </h2>
              </div>
              <dl className="grid grid-cols-1 gap-3 text-body-sm">
                <div className="border-b border-light-outline/60 pb-2">
                  <dt className="text-light-on-surface-muted">Administrator Name</dt>
                  <dd className="font-title text-title-sm text-light-on-surface">{adminProfile?.name}</dd>
                </div>
                <div className="border-b border-light-outline/60 pb-2">
                  <dt className="text-light-on-surface-muted">Authorized Email (Locked)</dt>
                  <dd className="font-title text-title-sm text-light-on-surface">{adminProfile?.email}</dd>
                </div>
                <div className="border-b border-light-outline/60 pb-2">
                  <dt className="text-light-on-surface-muted">Profile Claimed On</dt>
                  <dd className="font-medium text-light-on-surface">{adminProfile?.claimedAt}</dd>
                </div>
                <div>
                  <dt className="text-light-on-surface-muted">Access Policy</dt>
                  <dd className="text-success font-medium">
                    Single-Owner Lock Active · Dashboard &amp; Product Controls Restricted to Admin Only
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-light-surface border border-light-outline rounded-md p-gutter-xl flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Change Admin Password
              </h2>
              {pwdError && (
                <div role="alert" className="border border-deal-red rounded-sm p-2.5 text-body-sm text-deal-red">
                  {pwdError}
                </div>
              )}
              <form onSubmit={handleChangePassword} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="cur-adm-pwd" className="font-title text-label-sm">
                    Current Admin Password
                  </label>
                  <input
                    id="cur-adm-pwd"
                    type="password"
                    required
                    value={curAdminPwd}
                    onChange={(e) => setCurAdminPwd(e.target.value)}
                    className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="new-adm-pwd" className="font-title text-label-sm">
                    New Admin Password
                  </label>
                  <input
                    id="new-adm-pwd"
                    type="password"
                    required
                    value={newAdminPwd}
                    onChange={(e) => setNewAdminPwd(e.target.value)}
                    placeholder="Min 8 chars (letters + numbers)"
                    className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="confirm-adm-pwd" className="font-title text-label-sm">
                    Confirm New Password
                  </label>
                  <input
                    id="confirm-adm-pwd"
                    type="password"
                    required
                    value={confirmNewAdminPwd}
                    onChange={(e) => setConfirmNewAdminPwd(e.target.value)}
                    className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={pwdBusy}
                  className="mt-1 rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-md py-2 cursor-pointer disabled:opacity-60"
                >
                  {pwdBusy ? 'Updating...' : 'Update Admin Password'}
                </button>
              </form>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
