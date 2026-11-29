/**
 * RevenueDashboard N/A Merchant revenue metrics: earnings, commission, pending settlements.
 */
import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Clock, Package, RefreshCw } from 'lucide-react';
import { fetchVendorRevenue } from '../../services/api';

function MetricCard({ icon: Icon, label, value, sub, color = 'var(--forest-green)', bg = '#E8F5E9' }) {
  return (
    <div style={{
      backgroundColor: bg, borderRadius: '14px', padding: '16px 18px',
      border: `1px solid ${color}33`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <Icon size={15} style={{ color }} />
        <span style={{ fontSize: '11px', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--ink)' }}>{value}</div>
      {sub && <div style={{ fontSize: '12px', color: 'var(--ink-secondary)', marginTop: '4px' }}>{sub}</div>}
    </div>
  );
}

export default function RevenueDashboard({ vendorId, refreshVersion = 0 }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    if (!vendorId) { setLoading(false); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetchVendorRevenue(vendorId);
      setData(res);
    } catch (loadError) {
      setData(null);
      setError(loadError.message || 'Unable to load seller revenue data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [vendorId, refreshVersion]);

  if (!vendorId) return (
    <div style={{ padding: '24px', textAlign: 'center', color: 'var(--ink-secondary)', fontSize: '14px' }}>
      Select a vendor to view revenue metrics.
    </div>
  );

  if (loading) return (
    <div style={{ padding: '24px', textAlign: 'center', color: 'var(--ink-secondary)' }}>Loading revenue data…</div>
  );

  if (!data) return (
    <div style={{ padding: '22px', textAlign: 'center', color: 'var(--ink-secondary)', background: '#FFFFFF', border: '1px solid var(--border-cream)', borderRadius: '14px' }}>
      <p style={{ marginBottom: '12px' }}>{error || 'Revenue data is unavailable right now.'}</p>
      <button type="button" onClick={load} disabled={loading} className="pill-button-secondary">
        <RefreshCw size={14} /> {loading ? 'Retrying...' : 'Retry'}
      </button>
    </div>
  );

  const s = data.summary || {};
  const fmt = (n) => `${String.fromCharCode(8377)}${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  const fmtDate = (ts) => ts ? new Date(Number(ts) * 1000).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : 'N/A';

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', fontWeight: 600, margin: 0 }}>
          Revenue Dashboard
        </h3>
        <button onClick={load} disabled={loading} style={{
          display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px',
          border: '1px solid var(--border-cream)', borderRadius: 'var(--radius-pill)',
          background: '#fff', fontSize: '12px', color: 'var(--ink-secondary)', cursor: 'pointer',
        }}>
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
        <MetricCard
          icon={TrendingUp} label="Estimated Net Value" color="#2E7D32" bg="#E8F5E9"
          value={fmt(s.net_earnings_inr)}
          sub={`${s.settled_orders || 0} dispatched or delivered`}
        />
        <MetricCard
          icon={Clock} label="Pending" color="#F57F17" bg="#FFF8E1"
          value={fmt(s.pending_value_inr)}
          sub={`${s.pending_orders || 0} orders in progress`}
        />
        <MetricCard
          icon={DollarSign} label="Estimated Fee" color="#C62828" bg="#FFEBEE"
          value={fmt(s.commission_inr)}
          sub={`${s.commission_rate_pct || 2.5}% estimated platform fee`}
        />
        <MetricCard
          icon={Package} label="Assigned Orders" color="#1565C0" bg="#E3F2FD"
          value={s.total_orders || 0}
          sub={`${s.pending_orders || 0} in progress`}
        />
      </div>

      <p style={{ fontSize: '12px', color: 'var(--ink-muted)', margin: '0 0 16px' }}>
        Estimates use this seller's dispatched and delivered orders. Payment settlement is not connected; order value is shown separately in Order Analytics.
      </p>

      {/* Recent Orders Table */}
      {data.recent_orders?.length > 0 ? (
        <div>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>
            Recent Order Activity
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.recent_orders.map((order) => (
              <div key={order.order_id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                backgroundColor: '#FFFFFF', borderRadius: '10px',
                padding: '10px 14px', border: '1px solid var(--border-cream)',
                fontSize: '13px', flexWrap: 'wrap', gap: '8px',
              }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{order.order_id}</div>
                  <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>{fmtDate(order.created_at)}</div>
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-secondary)' }}>
                  {order.product_name || order.product_id} x {order.quantity}
                </div>
                <div style={{ fontWeight: 700, color: 'var(--forest-green)' }}>
                  {fmt((order.price_paise || 0) / 100)}
                </div>
                <div style={{
                  padding: '2px 10px', borderRadius: 'var(--radius-pill)',
                  fontSize: '11px', fontWeight: 700,
                  backgroundColor: order.status === 'delivered' ? '#E8F5E9' : order.status === 'dispatched' ? '#E3F2FD' : '#FFF8E1',
                  color: order.status === 'delivered' ? '#2E7D32' : order.status === 'dispatched' ? '#1565C0' : '#F57F17',
                }}>
                  {order.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ padding: '18px', textAlign: 'center', color: 'var(--ink-muted)', background: 'var(--bg-cream-subtle)', borderRadius: '12px' }}>No seller orders have been allocated yet.</div>
      )}
    </div>
  );
}
