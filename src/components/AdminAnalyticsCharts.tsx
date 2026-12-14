import React, { useState } from 'react';
import { formatINR } from '../data/catalog';
import { OrderRecord, PaymentMethod } from '../store/StoreContext';

export interface TrendPoint {
  key: string;
  label: string;
  sublabel: string;
  revenue: number;
  units: number;
  orderCount: number;
}

export interface CategoryChartRow {
  category: string;
  revenue: number;
  units: number;
  orderCount: number;
}

export interface PurchasedProductChartRow {
  productId: string;
  title: string;
  brand: string;
  category: string;
  image: string;
  units: number;
  revenue: number;
  orders: number;
  avgUnitPrice: number;
  lastPurchasedAt: string;
  existsInCatalog: boolean;
}

export interface CityChartRow {
  city: string;
  orders: number;
  revenue: number;
  units: number;
}

const CATEGORY_HEX: Record<string, string> = {
  Mobiles: '#007185',
  'Computers & Laptops': '#1E293B',
  Electronics: '#D97706',
  Fashion: '#CC0C39',
  'Home & Kitchen': '#067D62',
  'Books & Beauty': '#6366F1',
};

const PAYMENT_HEX: Record<PaymentMethod, string> = {
  'hdfc-card': '#007185',
  upi: '#FF9900',
  netbanking: '#232F3E',
  cod: '#067D62',
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  'hdfc-card': 'Credit / Debit Card',
  upi: 'UPI',
  netbanking: 'Net Banking',
  cod: 'Cash on Delivery',
};

const STATUS_HEX: Record<OrderRecord['status'], string> = {
  Confirmed: '#007185',
  Shipped: '#D97706',
  Delivered: '#067D62',
  Cancelled: '#CC0C39',
};

function formatCompactINR(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(amount >= 10000 ? 0 : 1)}k`;
  return `₹${amount}`;
}

function shortCategoryName(category: string): string {
  if (category === 'Computers & Laptops') return 'Computers';
  if (category === 'Home & Kitchen') return 'Home';
  if (category === 'Books & Beauty') return 'Books';
  return category;
}

function truncateLabel(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

// ==================== 1. PURCHASE TREND AREA & LINE GRAPH ====================
export function PurchaseTrendAreaChart({ points }: { points: TrendPoint[] }) {
  const [metric, setMetric] = useState<'revenue' | 'units'>('revenue');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 760;
  const height = 270;
  const pad = { top: 24, right: 24, bottom: 44, left: 68 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const values = points.map((p) => (metric === 'revenue' ? p.revenue : p.units));
  const rawMax = Math.max(0, ...values);
  const yMax = rawMax > 0 ? Math.ceil(rawMax * 1.15) : metric === 'revenue' ? 10000 : 10;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(yMax * r));

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? pad.left + plotW / 2
        : pad.left + (idx / Math.max(1, points.length - 1)) * plotW;
    const val = metric === 'revenue' ? pt.revenue : pt.units;
    const y = pad.top + plotH - (val / Math.max(1, yMax)) * plotH;
    return { x, y, pt, val };
  });

  const linePath =
    coords.length > 0
      ? coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
      : '';

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
      : '';

  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : coords[coords.length - 1] ?? null;
  const strokeColor = metric === 'revenue' ? '#007185' : '#D97706';
  const gradientId = metric === 'revenue' ? 'trend-rev-grad' : 'trend-units-grad';

  return (
    <section className="bg-light-surface border border-light-outline rounded-md p-gutter-xl flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Purchase Activity &amp; Revenue Trend
          </h2>
          <p className="text-body-sm text-light-on-surface-muted">
            Chronological curve across recorded purchases
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-subtle border border-light-outline">
          <button
            type="button"
            onClick={() => setMetric('revenue')}
            className={`px-3 py-1 rounded-sm text-label-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              metric === 'revenue'
                ? 'bg-light-surface text-light-on-surface shadow-xs'
                : 'text-light-on-surface-muted hover:text-light-on-surface'
            }`}
          >
            Revenue (₹)
          </button>
          <button
            type="button"
            onClick={() => setMetric('units')}
            className={`px-3 py-1 rounded-sm text-label-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              metric === 'units'
                ? 'bg-light-surface text-light-on-surface shadow-xs'
                : 'text-light-on-surface-muted hover:text-light-on-surface'
            }`}
          >
            Units Purchased
          </button>
        </div>
      </div>

      {points.length === 0 ? (
        <div className="h-56 flex flex-col items-center justify-center text-center border border-dashed border-light-outline rounded-sm px-4">
          <span className="material-symbols-outlined text-headline-lg text-light-on-surface-muted mb-1" aria-hidden="true">
            show_chart
          </span>
          <p className="text-body-sm text-light-on-surface-muted">
            Place your first checkout order to plot live purchase revenue and unit trends over time.
          </p>
        </div>
      ) : (
        <>
          {activePoint && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-body-sm text-light-on-surface-muted border-b border-light-outline/60 pb-2.5 tabular-nums">
              <span className="font-title text-light-on-surface">{activePoint.pt.label}</span>
              <span>{activePoint.pt.sublabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                Revenue: <strong className="text-light-on-surface">{formatINR(activePoint.pt.revenue)}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Units: <strong className="text-light-on-surface">{activePoint.pt.units}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Orders: <strong className="text-light-on-surface">{activePoint.pt.orderCount}</strong>
              </span>
            </div>
          )}

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label="Purchase revenue and units trend line graph"
              className="w-full min-w-[460px] h-auto select-none"
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity="0.24" />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Y Axis Ticks */}
              {ticks.map((tickVal, idx) => {
                const y = pad.top + plotH - (tickVal / Math.max(1, yMax)) * plotH;
                return (
                  <g key={idx}>
                    <line
                      x1={pad.left}
                      y1={y}
                      x2={width - pad.right}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                      strokeDasharray={idx === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={pad.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      fill="#64748B"
                      fontSize="11"
                      className="tabular-nums"
                    >
                      {metric === 'revenue' ? formatCompactINR(tickVal) : tickVal}
                    </text>
                  </g>
                );
              })}

              {/* Area Fill */}
              {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}

              {/* Single-point Vertical Stem */}
              {coords.length === 1 && (
                <line
                  x1={coords[0].x}
                  y1={coords[0].y}
                  x2={coords[0].x}
                  y2={pad.top + plotH}
                  stroke={strokeColor}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              )}

              {/* Line Stroke */}
              {coords.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Hover Crosshair + Data Points + X Labels */}
              {coords.map((c, i) => {
                const isActive = hoveredIdx === i || (hoveredIdx === null && i === coords.length - 1);
                const showXLabel =
                  coords.length <= 8 || i === 0 || i === coords.length - 1 || i % Math.ceil(coords.length / 7) === 0;
                return (
                  <g
                    key={c.pt.key}
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    {isActive && (
                      <line
                        x1={c.x}
                        y1={pad.top}
                        x2={c.x}
                        y2={pad.top + plotH}
                        stroke={strokeColor}
                        strokeOpacity="0.28"
                        strokeWidth="1"
                      />
                    )}
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={isActive ? 6 : 4}
                      fill="#FFFFFF"
                      stroke={strokeColor}
                      strokeWidth={isActive ? 3 : 2}
                    />
                    {/* Invisible generous hover hit area */}
                    <rect
                      x={c.x - Math.max(18, plotW / Math.max(2, coords.length * 2))}
                      y={pad.top}
                      width={Math.max(36, plotW / Math.max(1, coords.length))}
                      height={plotH}
                      fill="transparent"
                    />
                    {showXLabel && (
                      <text
                        x={c.x}
                        y={height - 14}
                        textAnchor="middle"
                        fill={isActive ? '#0F172A' : '#64748B'}
                        fontWeight={isActive ? '600' : '400'}
                        fontSize="11"
                      >
                        {truncateLabel(c.pt.label, 12)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </>
      )}
    </section>
  );
}

// ==================== 2. CATEGORY REVENUE VERTICAL COLUMN GRAPH ====================
export function CategoryRevenueColumnChart({
  data,
  selectedCategory,
  onSelectCategory,
}: {
  data: CategoryChartRow[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
}) {
  const [metric, setMetric] = useState<'revenue' | 'units'>('revenue');
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  const width = 660;
  const height = 275;
  const pad = { top: 28, right: 16, bottom: 48, left: 64 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const totalMetric = data.reduce((s, d) => s + (metric === 'revenue' ? d.revenue : d.units), 0);
  const rawMax = Math.max(0, ...data.map((d) => (metric === 'revenue' ? d.revenue : d.units)));
  const yMax = rawMax > 0 ? Math.ceil(rawMax * 1.18) : metric === 'revenue' ? 10000 : 10;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(yMax * r));

  const slotW = plotW / Math.max(1, data.length);
  const barW = Math.min(54, slotW * 0.56);
  const activeRow = data.find((d) => d.category === hoveredCat) ?? null;

  return (
    <section className="bg-light-surface border border-light-outline rounded-md p-gutter-xl flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Department Sales Comparison
          </h2>
          <p className="text-body-sm text-light-on-surface-muted">
            Click any department column to filter the entire dashboard
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-subtle border border-light-outline">
          <button
            type="button"
            onClick={() => setMetric('revenue')}
            className={`px-2.5 py-1 rounded-sm text-label-sm font-medium whitespace-nowrap cursor-pointer ${
              metric === 'revenue'
                ? 'bg-light-surface text-light-on-surface shadow-xs'
                : 'text-light-on-surface-muted hover:text-light-on-surface'
            }`}
          >
            Revenue
          </button>
          <button
            type="button"
            onClick={() => setMetric('units')}
            className={`px-2.5 py-1 rounded-sm text-label-sm font-medium whitespace-nowrap cursor-pointer ${
              metric === 'units'
                ? 'bg-light-surface text-light-on-surface shadow-xs'
                : 'text-light-on-surface-muted hover:text-light-on-surface'
            }`}
          >
            Units
          </button>
        </div>
      </div>

      {/* Interactive Status Readout */}
      <div className="min-h-[24px] flex flex-wrap items-center justify-between gap-2 text-body-sm text-light-on-surface-muted tabular-nums">
        {activeRow ? (
          <span>
            <strong className="text-light-on-surface">{activeRow.category}</strong> ·{' '}
            {formatINR(activeRow.revenue)} · {activeRow.units} {activeRow.units === 1 ? 'unit' : 'units'} ·{' '}
            {activeRow.orderCount} {activeRow.orderCount === 1 ? 'order' : 'orders'}
          </span>
        ) : (
          <span>
            Showing {selectedCategory === 'All' ? 'all 6 store departments' : `${selectedCategory} filter active`}
          </span>
        )}
        {selectedCategory !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="text-link-teal hover:underline font-medium cursor-pointer"
          >
            Clear category filter
          </button>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Vertical bar graph of sales by store category"
          className="w-full min-w-[420px] h-auto select-none"
        >
          {ticks.map((tickVal, idx) => {
            const y = pad.top + plotH - (tickVal / Math.max(1, yMax)) * plotH;
            return (
              <g key={idx}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeDasharray={idx === 0 ? undefined : '3 3'}
                />
                <text
                  x={pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize="11"
                  className="tabular-nums"
                >
                  {metric === 'revenue' ? formatCompactINR(tickVal) : tickVal}
                </text>
              </g>
            );
          })}

          {data.map((row, idx) => {
            const val = metric === 'revenue' ? row.revenue : row.units;
            const barH = val > 0 ? Math.max(4, (val / Math.max(1, yMax)) * plotH) : 0;
            const cx = pad.left + idx * slotW + slotW / 2;
            const x = cx - barW / 2;
            const y = pad.top + plotH - barH;
            const isSelected = selectedCategory === row.category;
            const isDimmed = selectedCategory !== 'All' && !isSelected;
            const fillHex = CATEGORY_HEX[row.category] ?? '#007185';
            const sharePct = totalMetric > 0 ? Math.round((val / totalMetric) * 100) : 0;

            return (
              <g
                key={row.category}
                onClick={() => onSelectCategory(isSelected ? 'All' : row.category)}
                onMouseEnter={() => setHoveredCat(row.category)}
                onMouseLeave={() => setHoveredCat(null)}
                className="cursor-pointer"
                opacity={isDimmed ? 0.35 : 1}
              >
                {/* Hover Column Track */}
                <rect
                  x={pad.left + idx * slotW + 4}
                  y={pad.top}
                  width={Math.max(10, slotW - 8)}
                  height={plotH}
                  rx="4"
                  fill={hoveredCat === row.category ? '#F8FAFC' : 'transparent'}
                />
                {/* Actual Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx="4"
                  fill={fillHex}
                />
                {/* Value Above Column */}
                {val > 0 && (
                  <text
                    x={cx}
                    y={y - 7}
                    textAnchor="middle"
                    fill="#0F172A"
                    fontSize="11"
                    fontWeight="600"
                    className="tabular-nums"
                  >
                    {metric === 'revenue' ? formatCompactINR(val) : `${val}`}
                  </text>
                )}
                {/* Category Label */}
                <text
                  x={cx}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  fill={isSelected || hoveredCat === row.category ? '#0F172A' : '#475569'}
                  fontWeight={isSelected ? '700' : '500'}
                  fontSize="11.5"
                >
                  {shortCategoryName(row.category)}
                </text>
                {/* Share % Sub-label */}
                <text
                  x={cx}
                  y={pad.top + plotH + 34}
                  textAnchor="middle"
                  fill="#64748B"
                  fontSize="10"
                  className="tabular-nums"
                >
                  {sharePct}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}

// ==================== 3. PAYMENT METHOD DONUT GRAPH ====================
export function PaymentShareDonutChart({
  paymentMap,
  totalOrders,
  totalRevenue,
  statusCounts,
}: {
  paymentMap: Record<PaymentMethod, { count: number; revenue: number }>;
  totalOrders: number;
  totalRevenue: number;
  statusCounts: Record<OrderRecord['status'], number>;
}) {
  const [hoveredMethod, setHoveredMethod] = useState<PaymentMethod | null>(null);

  const methods: PaymentMethod[] = ['hdfc-card', 'upi', 'netbanking', 'cod'];
  const radius = 64;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const segments = methods.map((m) => {
    const entry = paymentMap[m];
    const fraction = totalOrders > 0 ? entry.count / totalOrders : 0;
    const dashLength = fraction * circumference;
    const dashOffset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;
    return {
      method: m,
      label: PAYMENT_LABELS[m],
      color: PAYMENT_HEX[m],
      count: entry.count,
      revenue: entry.revenue,
      pct: Math.round(fraction * 100),
      dashLength,
      dashOffset,
    };
  });

  const activeSeg = hoveredMethod ? segments.find((s) => s.method === hoveredMethod) ?? null : null;
  const totalStatusCount = Object.values(statusCounts).reduce((s, n) => s + n, 0);

  return (
    <section className="bg-light-surface border border-light-outline rounded-md p-gutter-xl flex flex-col justify-between gap-5">
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Payment Method Distribution
          </h2>
          <p className="text-body-sm text-light-on-surface-muted">
            Order share &amp; value by checkout payment rail
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-5">
          {/* SVG Donut Chart */}
          <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 180 180" role="img" aria-label="Payment method share donut graph" className="w-full h-full -rotate-90">
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth={strokeWidth}
              />
              {totalOrders > 0 &&
                segments.map((seg) =>
                  seg.dashLength > 0 ? (
                    <circle
                      key={seg.method}
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={hoveredMethod === seg.method ? strokeWidth + 4 : strokeWidth}
                      strokeDasharray={`${seg.dashLength} ${circumference}`}
                      strokeDashoffset={seg.dashOffset}
                      onMouseEnter={() => setHoveredMethod(seg.method)}
                      onMouseLeave={() => setHoveredMethod(null)}
                      className="cursor-pointer transition-all duration-150"
                    />
                  ) : null
                )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
              {activeSeg ? (
                <>
                  <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
                    {activeSeg.pct}%
                  </span>
                  <span className="text-[11px] text-light-on-surface-muted leading-tight">
                    {activeSeg.label}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
                    {totalOrders}
                  </span>
                  <span className="text-[11px] text-light-on-surface-muted leading-tight">
                    {totalOrders === 1 ? 'Order' : 'Orders'}
                  </span>
                  <span className="text-[11px] font-medium text-light-on-surface tabular-nums mt-0.5">
                    {formatCompactINR(totalRevenue)}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Synchronized Legend */}
          <div className="flex-1 w-full flex flex-col gap-2">
            {segments.map((seg) => (
              <div
                key={seg.method}
                onMouseEnter={() => setHoveredMethod(seg.method)}
                onMouseLeave={() => setHoveredMethod(null)}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-sm border transition-colors cursor-default ${
                  hoveredMethod === seg.method
                    ? 'border-light-outline-strong bg-light-surface-subtle'
                    : 'border-light-outline/70'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="font-title text-label-sm text-light-on-surface truncate">
                      {seg.label}
                    </div>
                    <div className="text-[11px] text-light-on-surface-muted tabular-nums">
                      {seg.count} {seg.count === 1 ? 'order' : 'orders'} · {seg.pct}%
                    </div>
                  </div>
                </div>
                <div className="font-headline text-body-sm text-light-on-surface tabular-nums shrink-0">
                  {formatINR(seg.revenue)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Order Status Visual Distribution Bar */}
      <div className="border-t border-light-outline pt-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-label-sm">
          <span className="font-title text-light-on-surface">Fulfilment Status Graph</span>
          <span className="text-light-on-surface-muted tabular-nums">{totalStatusCount} total orders</span>
        </div>

        <div className="w-full h-3 rounded-xs bg-light-surface-subtle overflow-hidden flex">
          {(['Confirmed', 'Shipped', 'Delivered', 'Cancelled'] as OrderRecord['status'][]).map((st) => {
            const count = statusCounts[st];
            const pct = totalStatusCount > 0 ? (count / totalStatusCount) * 100 : 0;
            if (pct <= 0) return null;
            return (
              <div
                key={st}
                style={{ width: `${pct}%`, backgroundColor: STATUS_HEX[st] }}
                title={`${st}: ${count}`}
                className="h-full transition-all duration-200"
              />
            );
          })}
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          {(['Confirmed', 'Shipped', 'Delivered', 'Cancelled'] as OrderRecord['status'][]).map((st) => (
            <div key={st} className="bg-light-surface-subtle border border-light-outline rounded-sm py-1.5 px-1">
              <div className="font-headline text-title-sm tabular-nums" style={{ color: STATUS_HEX[st] }}>
                {statusCounts[st]}
              </div>
              <div className="text-[11px] text-light-on-surface-muted">{st}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ==================== 4. ALL PURCHASED PRODUCTS HORIZONTAL BAR GRAPH ====================
export function PurchasedProductsBarChart({
  products,
  onInspectProduct,
}: {
  products: PurchasedProductChartRow[];
  onInspectProduct: (productId: string, existsInCatalog: boolean) => void;
}) {
  const [metric, setMetric] = useState<'revenue' | 'units' | 'orders'>('revenue');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const sorted = [...products].sort((a, b) => {
    if (metric === 'units') return b.units - a.units || b.revenue - a.revenue;
    if (metric === 'orders') return b.orders - a.orders || b.revenue - a.revenue;
    return b.revenue - a.revenue;
  });

  const maxVal = Math.max(
    1,
    ...sorted.map((p) => (metric === 'revenue' ? p.revenue : metric === 'units' ? p.units : p.orders))
  );
  const totalMetric = sorted.reduce(
    (s, p) => s + (metric === 'revenue' ? p.revenue : metric === 'units' ? p.units : p.orders),
    0
  );

  const rowHeight = 36;
  const padTop = 10;
  const padBottom = 18;
  const labelW = 230;
  const valueW = 108;
  const chartW = 780;
  const barAreaW = chartW - labelW - valueW;
  const svgHeight = Math.max(120, padTop + padBottom + sorted.length * rowHeight);

  const hoveredItem = hoveredId ? sorted.find((p) => p.productId === hoveredId) ?? null : null;

  return (
    <section className="bg-light-surface border border-light-outline rounded-md p-gutter-xl flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            All Purchased Products Graph ({sorted.length}{' '}
            {sorted.length === 1 ? 'Product' : 'Products'})
          </h2>
          <p className="text-body-sm text-light-on-surface-muted">
            Every purchased item plotted without truncation — compare by revenue, units sold, or orders
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-subtle border border-light-outline">
          {(
            [
              { id: 'revenue', label: 'Revenue (₹)' },
              { id: 'units', label: 'Units Sold' },
              { id: 'orders', label: 'Orders' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMetric(opt.id)}
              className={`px-3 py-1 rounded-sm text-label-sm font-medium whitespace-nowrap cursor-pointer ${
                metric === opt.id
                  ? 'bg-light-surface text-light-on-surface shadow-xs'
                  : 'text-light-on-surface-muted hover:text-light-on-surface'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="h-44 flex flex-col items-center justify-center text-center border border-dashed border-light-outline rounded-sm px-4">
          <span className="material-symbols-outlined text-headline-lg text-light-on-surface-muted mb-1" aria-hidden="true">
            bar_chart
          </span>
          <p className="text-body-sm text-light-on-surface-muted">
            Every product purchased on Amazon.in will appear as a live bar in this graph.
          </p>
        </div>
      ) : (
        <>
          <div className="min-h-[24px] flex flex-wrap items-center justify-between gap-2 text-body-sm text-light-on-surface-muted border-b border-light-outline/60 pb-2 tabular-nums">
            {hoveredItem ? (
              <span>
                <strong className="text-light-on-surface">{hoveredItem.title}</strong> ({hoveredItem.category}) ·{' '}
                {formatINR(hoveredItem.revenue)} · {hoveredItem.units}{' '}
                {hoveredItem.units === 1 ? 'unit' : 'units'} across {hoveredItem.orders}{' '}
                {hoveredItem.orders === 1 ? 'order' : 'orders'}
              </span>
            ) : (
              <span>
                Plotting all {sorted.length} purchased {sorted.length === 1 ? 'SKU' : 'SKUs'} · Hover any bar for full metrics
              </span>
            )}
            <div className="hidden md:flex items-center gap-3 text-[11px]">
              {Object.entries(CATEGORY_HEX).map(([cat, hex]) => (
                <span key={cat} className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs" style={{ backgroundColor: hex }} />
                  <span>{shortCategoryName(cat)}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="w-full max-h-[480px] overflow-y-auto overflow-x-auto pr-1">
            <svg
              viewBox={`0 0 ${chartW} ${svgHeight}`}
              role="img"
              aria-label="Horizontal bar graph of all purchased products"
              className="w-full min-w-[540px] h-auto select-none"
            >
              {/* Vertical Reference Gridlines */}
              {[0.25, 0.5, 0.75, 1].map((frac) => {
                const gx = labelW + frac * barAreaW;
                return (
                  <line
                    key={frac}
                    x1={gx}
                    y1={padTop}
                    x2={gx}
                    y2={svgHeight - padBottom}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                );
              })}

              {sorted.map((item, idx) => {
                const val = metric === 'revenue' ? item.revenue : metric === 'units' ? item.units : item.orders;
                const barLen = Math.max(6, (val / maxVal) * barAreaW);
                const y = padTop + idx * rowHeight;
                const isHover = hoveredId === item.productId;
                const fillHex = CATEGORY_HEX[item.category] ?? '#007185';
                const pct = totalMetric > 0 ? Math.round((val / totalMetric) * 100) : 0;

                return (
                  <g
                    key={item.productId}
                    onMouseEnter={() => setHoveredId(item.productId)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => onInspectProduct(item.productId, item.existsInCatalog)}
                    className={item.existsInCatalog ? 'cursor-pointer' : 'cursor-default'}
                  >
                    <rect
                      x={0}
                      y={y}
                      width={chartW}
                      height={rowHeight - 4}
                      rx="4"
                      fill={isHover ? '#F8FAFC' : 'transparent'}
                    />

                    {/* Product Name Label */}
                    <text
                      x={labelW - 12}
                      y={y + 20}
                      textAnchor="end"
                      fill={isHover ? '#007185' : '#0F172A'}
                      fontWeight={isHover ? '600' : '500'}
                      fontSize="12"
                    >
                      {truncateLabel(item.title, 30)}
                    </text>

                    {/* Track Background */}
                    <rect
                      x={labelW}
                      y={y + 8}
                      width={barAreaW}
                      height={16}
                      rx="3"
                      fill="#F1F5F9"
                    />

                    {/* Value Bar */}
                    <rect
                      x={labelW}
                      y={y + 8}
                      width={barLen}
                      height={16}
                      rx="3"
                      fill={fillHex}
                      opacity={hoveredId && !isHover ? 0.55 : 1}
                    />

                    {/* Numeric Value Readout */}
                    <text
                      x={labelW + barAreaW + 10}
                      y={y + 20}
                      textAnchor="start"
                      fill="#0F172A"
                      fontWeight="600"
                      fontSize="11.5"
                      className="tabular-nums"
                    >
                      {metric === 'revenue'
                        ? `${formatCompactINR(val)} (${pct}%)`
                        : `${val} ${metric === 'units' ? 'u' : 'ord'} (${pct}%)`}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </>
      )}
    </section>
  );
}

// ==================== 5. REGIONAL CITY DEMAND BAR GRAPH ====================
export function CityDemandBarChart({ cities }: { cities: CityChartRow[] }) {
  const maxRev = Math.max(1, ...cities.map((c) => c.revenue));

  return (
    <section className="bg-light-surface border border-light-outline rounded-md p-gutter-xl flex flex-col gap-4">
      <div>
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Regional Demand by City
        </h2>
        <p className="text-body-sm text-light-on-surface-muted">
          Purchase volume and revenue across delivery cities
        </p>
      </div>

      {cities.length === 0 ? (
        <div className="h-40 flex flex-col items-center justify-center text-center border border-dashed border-light-outline rounded-sm px-4">
          <span className="material-symbols-outlined text-headline-md text-light-on-surface-muted mb-1" aria-hidden="true">
            location_city
          </span>
          <p className="text-body-sm text-light-on-surface-muted">
            City-level purchase demand graphs will populate as orders are placed.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {cities.map((c, idx) => {
            const pct = Math.max(6, Math.round((c.revenue / maxRev) * 100));
            return (
              <div key={c.city} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2 text-body-sm">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-title text-light-on-surface truncate">{c.city}</span>
                    <span className="text-[12px] text-light-on-surface-muted tabular-nums shrink-0">
                      {c.orders} {c.orders === 1 ? 'order' : 'orders'} · {c.units}{' '}
                      {c.units === 1 ? 'unit' : 'units'}
                    </span>
                  </div>
                  <span className="font-headline text-body-sm text-light-on-surface tabular-nums shrink-0">
                    {formatINR(c.revenue)}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-xs bg-light-surface-subtle overflow-hidden">
                  <div
                    className="h-full rounded-xs transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: idx === 0 ? '#007185' : idx === 1 ? '#FF9900' : '#475569',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
