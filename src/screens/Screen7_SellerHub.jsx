import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowUpRight, Boxes, RefreshCw, ShoppingBag, WalletCards } from 'lucide-react';
import TransactionsTable from '../components/merchant/TransactionsTable';
import TopProducts from '../components/merchant/TopProducts';
import GovernanceOverview from '../components/merchant/GovernanceOverview';
import SLAOverview from '../components/merchant/SLAOverview';
import VendorOrderInbox from '../components/merchant/VendorOrderInbox';
import PDFCatalogUploader from '../components/merchant/PDFCatalogUploader';
import SalesAnalytics from '../components/merchant/SalesAnalytics';
import MerchantIntelligence from '../components/merchant/MerchantIntelligence';
import InventoryManager from '../components/merchant/InventoryManager';
import RevenueDashboard from '../components/merchant/RevenueDashboard';
import {
  fetchAuditLogs,
  fetchGovernanceSummary,
  fetchListings,
  fetchVendorOrders,
  fetchSLAMetrics
} from '../services/api';

const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'Time unavailable';
  const numericTimestamp = Number(timestamp);
  const date = new Date(Number.isNaN(numericTimestamp) ? timestamp : numericTimestamp * 1000);
  return Number.isNaN(date.getTime()) ? 'Time unavailable' : date.toLocaleString();
};

const fetchDashboardData = async (vendorId) => {
  const results = await Promise.allSettled([
    fetchVendorOrders(vendorId).then((result) => result?.orders),
    fetchListings(vendorId),
    fetchSLAMetrics(),
    fetchGovernanceSummary(),
    fetchAuditLogs(5)
  ]);
  const value = (index) => results[index].status === 'fulfilled' ? results[index].value : null;
  const [orders, listings, sla, governance, auditLogs] = [0, 1, 2, 3, 4].map(value);
  return { orders, listings, sla, governance, auditLogs };
};

const mapGovernanceDecisions = (logs = []) => logs.map((log) => ({
  id: log.id,
  action: (log.action_type || 'Agent action').replace(/_/g, ' ').toLowerCase(),
  status: log.decision === 'AUTO_EXECUTE'
    ? 'approved'
    : log.decision === 'HUMAN_APPROVAL'
      ? 'pending'
      : 'blocked',
  timestamp: formatTimestamp(log.timestamp),
  details: log.reason_code || log.explainability || 'Decision recorded in the governance audit.'
}));

const getGovernanceStats = (summary) => {
  if (!summary) return [];
  return [
    {
      id: 'evaluated',
      label: 'Proposals evaluated',
      value: summary.total_proposals_evaluated ?? 0
    },
    {
      id: 'approved',
      label: 'Auto-executed',
      value: summary.auto_executed_actions ?? 0
    },
    {
      id: 'pending',
      label: 'Human approval',
      value: summary.actions_requiring_approval ?? 0
    },
    {
      id: 'blocked',
      label: 'Blocked',
      value: summary.blocked_actions ?? 0
    }
  ];
};

export default function Screen7_SellerHub({
  listingsRefreshVersion,
  onOpenAddListing,
  onShowToast,
  currentUser,
  vendorId: selectedVendorId,
  onVendorChange
}) {
  const [backendData, setBackendData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(null);
  const [dashboardRefreshVersion, setDashboardRefreshVersion] = useState(0);
  const vendorId = currentUser?.vendor_id || selectedVendorId || 'VEN-BLR-001';

  const loadBackendData = async ({ manual = false } = {}) => {
    setRefreshError(null);
    if (manual) {
      setIsRefreshing(true);
    }
    try {
      setBackendData(await fetchDashboardData(vendorId));
      setDashboardRefreshVersion((version) => version + 1);
    } catch (error) {
      console.error('[Merchant dashboard] Failed to load backend data:', error);
      setRefreshError('Unable to refresh dashboard data. Try again.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setBackendData(null);
    setRefreshError(null);
    fetchDashboardData(vendorId).then((data) => {
      if (active) setBackendData(data);
    }).catch((error) => {
      console.error('[Merchant dashboard] Failed to load backend data:', error);
      if (active) setRefreshError('Unable to load dashboard data.');
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, [listingsRefreshVersion, vendorId]);

  const displayOrders = useMemo(() => {
    const source = Array.isArray(backendData?.orders) ? backendData.orders : [];
    return source.map((order) => ({
      ...order,
      id: String(order.id || 'Unknown order'),
      item: order.item || order.product_name || 'Unnamed product',
      status: order.status || 'unknown',
      price: order.price == null
        ? (order.price_paise == null ? null : Number(order.price_paise) / 100)
        : Number(order.price),
      timestamp: order.timestamp || formatTimestamp(order.created_at)
    }));
  }, [backendData]);

  const recordedSalesOrders = useMemo(
    () => displayOrders.filter((order) => ['placed', 'allocated', 'acknowledged', 'accepted', 'preparing', 'dispatched', 'delivered'].includes(order.status)),
    [displayOrders]
  );

  const salesData = useMemo(() => recordedSalesOrders.map((order) => {
    const createdAt = Number(order.created_at);
    const timestamp = Number.isFinite(createdAt) && createdAt > 0
      ? createdAt * 1000
      : Date.parse(order.timestamp);
    const price = Number(order.price);
    const pricePaise = Number(order.price_paise);
    return {
      timestamp,
      value: Number.isFinite(price) && price > 0 ? price : (Number.isFinite(pricePaise) ? pricePaise / 100 : 0)
    };
  }).filter((order) => Number.isFinite(order.timestamp) && order.value > 0)
    .sort((a, b) => a.timestamp - b.timestamp), [recordedSalesOrders]);

  const displayListings = useMemo(
    () => Array.isArray(backendData?.listings) ? backendData.listings : [],
    [backendData]
  );

  const kpiMetrics = useMemo(() => {
    return {
      activeProducts: Array.isArray(backendData?.listings)
        ? displayListings.filter((listing) => !/inactive|blocked/i.test(listing.status || '')).length
        : null,
      recordedOrders: Array.isArray(backendData?.orders) ? displayOrders.length : null,
      cancelledOrders: Array.isArray(backendData?.orders)
        ? displayOrders.filter((order) => ['failed', 'cancelled', 'rejected'].includes(order.status)).length
        : null,
      recordedOrderValue: Array.isArray(backendData?.orders)
        ? recordedSalesOrders
          .reduce((total, order) => {
            const price = Number(order.price);
            const pricePaise = Number(order.price_paise);
            return total + (Number.isFinite(price) && price > 0 ? price : (Number.isFinite(pricePaise) ? pricePaise / 100 : 0));
          }, 0)
        : null
    };
  }, [backendData, displayListings, displayOrders, recordedSalesOrders]);

  const connected = Array.isArray(backendData?.orders) && Array.isArray(backendData?.listings);
  const hasUnavailableData = !connected;
  const governanceStats = getGovernanceStats(backendData?.governance);
  const governanceDecisions = mapGovernanceDecisions(
    Array.isArray(backendData?.auditLogs) ? backendData.auditLogs : []
  );
  const products = displayListings.slice(0, 5).map((listing) => ({
    ...listing,
    sku: listing.id,
    stock: Number(listing.stock) || 0,
    price: Number(listing.price) || 0
  }));
  const pendingOrders = displayOrders.filter((order) => ['allocated', 'acknowledged', 'accepted', 'preparing'].includes(order.status));
  const lowStockCount = displayListings.filter((listing) => !/inactive|blocked/i.test(listing.status || '') && Number(listing.stock) <= 5).length;
  const avgOrderValue = recordedSalesOrders.length ? kpiMetrics.recordedOrderValue / recordedSalesOrders.length : 0;
  const statFormat = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  const merchantName = currentUser?.name?.split(' ')[0] || 'Merchant';

  return (
    <div style={{ minHeight: '100%', backgroundColor: 'var(--bg-cream)' }}>
      <main className="merchant-content merchant-dashboard" style={{ maxWidth: '1480px', margin: '0 auto' }}>
        <div className="merchant-welcome">
          <div className="merchant-welcome-copy">
            <div className="merchant-eyebrow"><span /> STORE OVERVIEW</div>
            <h1>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {merchantName}</h1>
          <p>Here's what's happening with your store today.</p>
          </div>
          <div className="merchant-welcome-actions">
            <div className={`merchant-connection ${connected ? 'is-connected' : 'is-loading'}`}>
              <span />{isLoading ? 'Updating data' : connected ? 'Live store data' : 'Some data unavailable'}
            </div>
            <button type="button" className="merchant-refresh" onClick={() => loadBackendData({ manual: true })} disabled={isRefreshing}>
              <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} /> Refresh
            </button>
          </div>
          <div className="merchant-store-context">
            <span>ACTIVE STORE</span><strong>{vendorId}</strong><i>Orders and listings on this page belong to this store</i>
          </div>
        </div>

        {hasUnavailableData && !isLoading && (
          <div role="status" className="merchant-data-alert"><AlertCircle size={17} /> Some store data could not be loaded. Unavailable values are left blank.</div>
        )}
        {refreshError && <div role="alert" className="merchant-data-alert is-error"><AlertCircle size={17} />{refreshError}</div>}

        <section className="merchant-metric-grid" aria-label="Store metrics">
          <article className="merchant-metric-card">
            <div className="merchant-metric-top"><span>ORDER VALUE</span><WalletCards size={17} /></div>
            <strong>{Array.isArray(backendData?.orders) ? statFormat(kpiMetrics.recordedOrderValue) : '—'}</strong>
            <small>All recorded store orders</small>
          </article>
          <article className="merchant-metric-card">
            <div className="merchant-metric-top"><span>ORDERS</span><ShoppingBag size={17} /></div>
            <strong>{Array.isArray(backendData?.orders) ? kpiMetrics.recordedOrders : '—'}</strong>
            <small>{pendingOrders.length} in fulfillment</small>
          </article>
          <article className="merchant-metric-card">
            <div className="merchant-metric-top"><span>ACTIVE LISTINGS</span><Boxes size={17} /></div>
            <strong>{Array.isArray(backendData?.listings) ? kpiMetrics.activeProducts : '—'}</strong>
            <small>{lowStockCount} listings at 5 units or fewer</small>
          </article>
          <article className="merchant-metric-card">
            <div className="merchant-metric-top"><span>AVERAGE ORDER</span><ArrowUpRight size={17} /></div>
            <strong>{Array.isArray(backendData?.orders) ? statFormat(avgOrderValue) : '—'}</strong>
            <small>Recorded value per order</small>
          </article>
        </section>

        <section className="merchant-section merchant-priority-section">
          <div className="merchant-section-heading">
            <div><span className="merchant-section-kicker">FULFILLMENT</span><h2>Store order activity</h2><p>Actionable allocated orders and view-only history from this store.</p></div>
            <span className="merchant-count-pill">{pendingOrders.length} in progress</span>
          </div>
          <VendorOrderInbox
            key={`${currentUser?.id || 'demo'}:${currentUser?.vendor_id || ''}`}
            onShowToast={onShowToast}
            currentUser={currentUser}
            onVendorChange={onVendorChange}
            onOrdersChanged={() => loadBackendData()}
          />
        </section>

        <section className="merchant-section">
          <div className="merchant-section-heading">
            <div><span className="merchant-section-kicker">PERFORMANCE</span><h2>Store performance</h2><p>Order activity by period and current revenue estimates.</p></div>
          </div>
          <div className="merchant-content-grid">
            <SalesAnalytics salesData={salesData} />
            <div className="merchant-panel"><RevenueDashboard vendorId={vendorId} refreshVersion={dashboardRefreshVersion} /></div>
          </div>
        </section>

        <section className="merchant-section">
          <div className="merchant-section-heading">
            <div><span className="merchant-section-kicker">CATALOG & STOCK</span><h2>Products and inventory</h2><p>Keep listings accurate and stock levels current.</p></div>
            <button type="button" className="merchant-add-listing" onClick={onOpenAddListing}>Add listing <ArrowUpRight size={15} /></button>
          </div>
          <div className="merchant-content-grid">
            <TopProducts products={products} isAvailable={Array.isArray(backendData?.listings)} onViewAll={onOpenAddListing} />
            <div className="merchant-panel"><InventoryManager vendorId={vendorId} onShowToast={onShowToast} /></div>
          </div>
        </section>

        <section className="merchant-section">
          <div className="merchant-section-heading">
            <div><span className="merchant-section-kicker">ORDER HISTORY</span><h2>Recent transactions</h2><p>Search and review all recorded store orders.</p></div>
          </div>
          <TransactionsTable orders={displayOrders} isAvailable={Array.isArray(backendData?.orders)} />
        </section>

        <section className="merchant-section">
          <div className="merchant-section-heading">
            <div><span className="merchant-section-kicker">CATALOG QUALITY</span><h2>Store insights</h2><p>Suggestions based on your listings and order activity.</p></div>
          </div>
          <MerchantIntelligence
            listings={displayListings}
            orders={displayOrders}
            isAvailable={Array.isArray(backendData?.listings) && Array.isArray(backendData?.orders)}
            onViewInsights={(category, insight) => onShowToast?.(`${category.replace(/_/g, ' ')}: ${insight.description}`)}
          />
        </section>

        <details className="merchant-operations-details">
          <summary>Governance and service operations <span>Shared platform metrics</span></summary>
          <div className="merchant-content-grid">
            <GovernanceOverview stats={governanceStats} decisions={governanceDecisions} />
            <SLAOverview metrics={backendData?.sla || null} isLoading={isLoading} />
          </div>
        </details>

        <section className="merchant-section merchant-import-section">
          <div className="merchant-section-heading">
            <div><span className="merchant-section-kicker">CATALOG IMPORT</span><h2>Import product listings</h2><p>Upload your merchant catalog to create or update listings.</p></div>
          </div>
          <PDFCatalogUploader onUploadSuccess={() => loadBackendData({ manual: true })} onShowToast={onShowToast} currentUser={currentUser} vendorId={vendorId} />
        </section>

      </main>
    </div>
  );
}
