import React, { useState } from 'react';
import {
  TrendingUp,
  Calendar,
  ChevronDown
} from 'lucide-react';

// Simple SVG line chart component
function SalesChart({ data, height = 200 }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div style={{
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--ink-muted)',
        fontSize: '14px'
      }}>
        No sales data available
      </div>
    );
  }

  if (data.every((point) => point.value === 0)) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-muted)', fontSize: '13px', borderRadius: '12px', background: 'var(--bg-cream-subtle)' }}>
        No recorded order value in this period.
      </div>
    );
  }

  const maxValue = Math.max(...data.map(d => d.value), 0);
  const minValue = 0;
  const range = maxValue || 1;

  const width = 800;
  const padding = { top: 20, right: 20, bottom: 30, left: 52 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const points = data.map((d, i) => ({
    x: data.length === 1
      ? padding.left + chartWidth / 2
      : padding.left + (i / (data.length - 1)) * chartWidth,
    y: padding.top + chartHeight - ((d.value - minValue) / range) * chartHeight,
    ...d
  }));

  const pathData = points.map((p, i) => 
    i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`
  ).join(' ');

  const areaPath = `${pathData} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`;

  return (
    <div style={{ position: 'relative', width: '100%', height }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: '100%' }}
        preserveAspectRatio="none"
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = padding.top + chartHeight * ratio;
          const value = maxValue - (range * ratio);
          return (
            <g key={i}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="var(--border-cream)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="var(--ink-muted)"
              >
                {value >= 100000 ? `${(value / 100000).toFixed(value % 100000 ? 1 : 0)}L` : value >= 1000 ? `${(value / 1000).toFixed(value % 1000 ? 1 : 0)}k` : value.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path
          d={areaPath}
          fill="url(#gradient)"
          opacity="0.3"
        />

        {/* Line */}
        <path
          d={pathData}
          fill="none"
          stroke="var(--forest-green)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIndex === i ? 6 : 4}
              fill="#FFFFFF"
              stroke="var(--forest-green)"
              strokeWidth="2"
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
            {hoveredIndex === i && (
              <g>
                <rect
                  x={p.x - 40}
                  y={p.y - 35}
                  width="80"
                  height="24"
                  rx="6"
                  fill="var(--ink)"
                />
                <text
                  x={p.x}
                  y={p.y - 19}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#FFFFFF"
                  fontWeight="600"
                >
                  INR {p.value.toLocaleString('en-IN')}
                </text>
              </g>
            )}
          </g>
        ))}

        {/* X-axis labels */}
        {points.filter((_, i) => i % Math.max(1, Math.ceil(points.length / 6)) === 0).map((p, i) => (
          <text
            key={i}
            x={p.x}
            y={height - 8}
            textAnchor="middle"
            fontSize="10"
            fill="var(--ink-muted)"
          >
            {p.label}
          </text>
        ))}

        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--forest-green)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--forest-green)" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export default function SalesAnalytics({ salesData = [] }) {
  const [dateRange, setDateRange] = useState('Last 30 days');
  const [showDateMenu, setShowDateMenu] = useState(false);
  const [now] = useState(() => Date.now());

  const dateOptions = ['Last 7 days', 'Last 30 days', 'Last 90 days', 'This year'];
  const currentDate = new Date(now);
  const numberOfDays = dateRange === 'This year'
    ? Math.ceil((currentDate - new Date(currentDate.getFullYear(), 0, 1)) / 86400000) + 1
    : Number(dateRange.match(/\d+/)?.[0] || 30);
  const startDate = new Date(now);
  startDate.setHours(0, 0, 0, 0);
  startDate.setDate(startDate.getDate() - numberOfDays + 1);
  const bucketByDay = dateRange === 'Last 7 days';
  const dates = [];
  for (let i = 0; i < numberOfDays; i += 1) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    if (!bucketByDay) date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    if (!dates.some((entry) => entry.key === key)) dates.push({ key, date });
  }
  const buckets = new Map(dates.map(({ key }) => [key, 0]));
  (Array.isArray(salesData) ? salesData : []).forEach((sale) => {
    const timestamp = Number(sale.timestamp);
    const value = Number(sale.value);
    if (!Number.isFinite(timestamp) || !Number.isFinite(value) || timestamp < startDate.getTime() || timestamp > now) return;
    const date = new Date(timestamp);
    date.setHours(0, 0, 0, 0);
    if (!bucketByDay) date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    if (buckets.has(key)) buckets.set(key, buckets.get(key) + value);
  });
  const data = dates.map(({ key, date }) => ({
    label: bucketByDay || dates.length <= 6
      ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      : `Week of ${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`,
    value: buckets.get(key) || 0
  }));
  const totalSales = (Array.isArray(salesData) ? salesData : []).reduce((sum, sale) => {
    const timestamp = Number(sale.timestamp);
    return Number.isFinite(timestamp) && timestamp >= startDate.getTime() && timestamp <= now
      ? sum + (Number(sale.value) || 0)
      : sum;
  }, 0);
  const completedDays = Math.max(1, Math.min(numberOfDays, Math.floor((now - startDate.getTime()) / 86400000) + 1));
  const avgSales = totalSales / completedDays;
  const maxSales = data.length ? Math.max(...data.map(d => d.value)) : 0;
  const midpoint = Math.floor(data.length / 2);
  const previous = data.slice(0, midpoint);
  const recent = data.slice(midpoint);
  const previousAverage = previous.length ? previous.reduce((sum, point) => sum + point.value, 0) / previous.length : 0;
  const recentAverage = recent.length ? recent.reduce((sum, point) => sum + point.value, 0) / recent.length : 0;
  const growth = previous.length && previousAverage > 0
    ? `${recentAverage >= previousAverage ? '+' : ''}${((recentAverage - previousAverage) / previousAverage * 100).toFixed(1)}%`
    : 'N/A';

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      border: '1px solid var(--border-cream)',
      borderRadius: '16px',
      padding: '24px'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div>
          <h3 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '18px',
            fontWeight: 600,
            color: 'var(--ink)',
            marginBottom: '4px'
          }}>
            Order Analytics
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
            Recorded order value over time
          </p>
        </div>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowDateMenu(!showDateMenu)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 12px',
              backgroundColor: 'var(--bg-cream-subtle)',
              border: '1px solid var(--border-cream)',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--ink)',
              cursor: 'pointer'
            }}
          >
            <Calendar size={14} />
            <span>{dateRange}</span>
            <ChevronDown size={12} />
          </button>

          {showDateMenu && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              right: 0,
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--border-cream)',
              borderRadius: '10px',
              boxShadow: 'var(--shadow-warm-md)',
              padding: '6px',
              minWidth: '140px',
              zIndex: 50
            }}>
              {dateOptions.map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    setDateRange(option);
                    setShowDateMenu(false);
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    border: 'none',
                    backgroundColor: dateRange === option ? 'var(--forest-green-light)' : 'transparent',
                    color: dateRange === option ? 'var(--forest-green)' : 'var(--ink)',
                    fontSize: '12px',
                    fontWeight: dateRange === option ? 600 : 500,
                    borderRadius: '6px',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: '16px',
        marginBottom: '20px',
        paddingBottom: '16px',
        borderBottom: '1px solid var(--border-cream-subtle)'
      }}>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--ink-muted)', marginBottom: '4px' }}>
            Recorded Order Value
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--ink)' }}>
            INR {totalSales.toLocaleString('en-IN')}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--ink-muted)', marginBottom: '4px' }}>
            Daily Average
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--ink)' }}>
            {avgSales == null ? 'N/A' : `INR ${avgSales.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--ink-muted)', marginBottom: '4px' }}>
            Peak Period
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--ink)' }}>
            {maxSales == null ? 'N/A' : `INR ${maxSales.toLocaleString('en-IN')}`}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--ink-muted)', marginBottom: '4px' }}>
            Growth
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '20px',
            fontWeight: 700,
            color: growth.startsWith('-') ? '#B91C1C' : '#166534'
          }}>
            {growth.startsWith('-') ? null : <TrendingUp size={18} />}
            {growth}
          </div>
        </div>
      </div>

      {/* Chart */}
      <SalesChart data={data} height={220} />
    </div>
  );
}
