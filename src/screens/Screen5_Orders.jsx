import React, { useEffect, useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  FileCheck, 
  ShieldCheck,
  ChevronRight,
  X,
  Truck,
  PackageCheck
} from 'lucide-react';
import TrustReceipt from '../components/TrustReceipt';
import { fetchOrderReceipt, updateDeliveryStatus } from '../services/api';

const ORDER_STATUS_LABELS = {
  allocated: 'Awaiting vendor',
  acknowledged: 'Vendor acknowledged',
  accepted: 'Vendor accepted',
  preparing: 'Preparing',
  dispatched: 'On the way',
  delivered: 'Delivered',
  rejected: 'Vendor declined',
  cancelled: 'Cancelled',
  placed: 'Placed',
  needs_ok: 'Needs your OK',
  failed: 'Not placed'
};

const ACTIVE_ORDER_STATUSES = ['needs_ok', 'allocated', 'acknowledged', 'accepted', 'preparing'];

const TIMELINE_STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'delivered', label: 'Delivered' },
];

function getTimelineIndex(status) {
  switch (status) {
    case 'placed':
    case 'allocated':
      return 0;
    case 'acknowledged':
    case 'accepted':
      return 1;
    case 'preparing':
      return 2;
    case 'dispatched':
      return 3;
    case 'delivered':
      return 4;
    default:
      return -1;
  }
}

function OrderTimeline({ status }) {
  const currentIdx = getTimelineIndex(status);
  if (currentIdx < 0) return null;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '12px',
      padding: '10px 12px',
      backgroundColor: '#FFFFFF',
      borderRadius: '12px',
      border: '1px solid var(--border-cream)',
      gap: '4px'
    }}>
      {TIMELINE_STEPS.map((step, idx) => {
        const done = idx <= currentIdx;
        const active = idx === currentIdx;
        return (
          <React.Fragment key={step.key}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: '52px' }}>
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                backgroundColor: done ? 'var(--forest-green)' : 'var(--bg-cream-subtle)',
                border: active ? '2px solid #86EFAC' : `1px solid ${done ? 'var(--forest-green)' : 'var(--border-cream)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontSize: '10px',
                fontWeight: 700
              }}>
                {done ? '✓' : idx + 1}
              </div>
              <span style={{
                fontSize: '10px',
                fontWeight: active ? 700 : 500,
                color: done ? 'var(--forest-green)' : 'var(--ink-muted)',
                textAlign: 'center'
              }}>
                {step.label}
              </span>
            </div>
            {idx < TIMELINE_STEPS.length - 1 && (
              <div style={{
                flex: 1,
                height: '2px',
                backgroundColor: idx < currentIdx ? 'var(--forest-green)' : 'var(--border-cream)',
                marginBottom: '16px'
              }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function getOrderStatusMessage(order) {
  switch (order.status) {
    case 'allocated':
      return `Assigned to ${order.vendor_name || order.merchant || 'a nearby store'}; waiting for vendor confirmation.`;
    case 'acknowledged':
      return 'The vendor acknowledged your order and is reviewing it.';
    case 'accepted':
      return 'The vendor accepted your order and is preparing the shipment.';
    case 'preparing':
      return 'Your order is being prepared by the vendor.';
    case 'dispatched':
      return order.tracking_ref
        ? `Your order was dispatched via ${order.carrier_name || 'the carrier'}. Tracking reference: ${order.tracking_ref}.`
        : 'Your order has been dispatched by the vendor.';
    case 'delivered':
      return 'Your order has been marked delivered.';
    case 'rejected':
      return 'The vendor declined. Cairn is checking for another eligible store.';
    case 'cancelled':
      return 'This order was cancelled.';
    case 'placed':
      return 'Your order was placed; fulfillment updates will appear here.';
    case 'needs_ok':
      return 'Waiting for your explicit OK before the order can proceed.';
    case 'failed':
      return order.flagReason || 'This order was not placed.';
    default:
      return 'Order status is being updated.';
  }
}

export default function Screen5_Orders({
  orders,
  onNavigateToScreen,
  onShowToast,
  currentUser: _currentUser,
  currentLocation: _currentLocation,
  ordersAvailable = true
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [receiptError, setReceiptError] = useState('');
  const [receiptLoading, setReceiptLoading] = useState(false);
  const selectedOrder = orders.find((order) => String(order.id) === String(selectedOrderId)) || null;

  useEffect(() => {
    if (!selectedOrderId) {
      setReceipt(null);
      setReceiptError('');
      return undefined;
    }
    let active = true;
    setReceipt(null);
    setReceiptError('');
    setReceiptLoading(true);
    fetchOrderReceipt(selectedOrderId)
      .then((record) => { if (active) setReceipt(record); })
      .catch(() => { if (active) setReceiptError('The signed receipt is unavailable. Showing the order record instead.'); })
      .finally(() => { if (active) setReceiptLoading(false); });
    return () => { active = false; };
  }, [selectedOrderId]);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const handleConfirmDelivery = async (e, order) => {
    e.stopPropagation();
    setUpdatingOrderId(order.id);
    try {
      await updateDeliveryStatus(order.id, 'delivered');
      order.status = 'delivered';
      onShowToast?.(`Order #${order.id} marked as delivered.`, 'success');
    } catch (err) {
      onShowToast?.(err.message || 'Could not update delivery status.', 'error');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return ACTIVE_ORDER_STATUSES.includes(order.status);
    if (activeTab === 'failed') return ['failed', 'rejected', 'cancelled'].includes(order.status);
    return order.status === activeTab;
  });
  const activeCount = orders.filter((order) => ['needs_ok', 'allocated', 'acknowledged', 'accepted', 'preparing'].includes(order.status)).length;
  const recordedValue = orders
    .filter((order) => ['placed', 'allocated', 'acknowledged', 'accepted', 'preparing', 'dispatched', 'delivered'].includes(order.status))
    .reduce((total, order) => total + (Number(order.price) || 0), 0);
  const deliveredCount = orders.filter((order) => order.status === 'delivered').length;

  const getCount = (status) => {
    if (status === 'all') return orders.length;
    if (status === 'active') return orders.filter((order) => ACTIVE_ORDER_STATUSES.includes(order.status)).length;
    if (status === 'failed') return orders.filter((order) => ['failed', 'rejected', 'cancelled'].includes(order.status)).length;
    return orders.filter(o => o.status === status).length;
  };

  return (
    <div className="orders-screen-wrap animate-fade-in" style={{ paddingBottom: '80px' }}>
      <div style={{
        maxWidth: 'var(--max-width)',
        margin: '0 auto',
        padding: '36px 24px'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '28px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700, color: 'var(--forest-green)', marginBottom: '4px' }}>
              <ShieldCheck size={14} />
              <span>DETERMINISTIC ACQUISITION LEDGER</span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.2rem, 4vw, 3rem)', fontWeight: 500, color: 'var(--ink)' }}>
              Order Sanctuary
            </h1>
            <p style={{ fontSize: '16px', color: 'var(--ink-secondary)', marginTop: '4px' }}>
              Track vendor confirmation, preparation, and shipment updates.
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-pill)',
            padding: '8px 18px',
            border: '1px solid var(--border-cream)',
            boxShadow: 'var(--shadow-warm-sm)'
          }}>
            <span style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>Orders:</span>
            <strong style={{ fontSize: '14px', color: 'var(--forest-green)' }}>
              {orders.length}
            </strong>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '12px', marginBottom: '24px' }}>
          {[
            { label: 'My recorded orders', value: ordersAvailable ? orders.length : 'Loading' },
            { label: 'In progress', value: ordersAvailable ? activeCount : 'Loading' },
            { label: 'Delivered', value: ordersAvailable ? deliveredCount : 'Loading' },
            { label: 'All-time order value', value: ordersAvailable ? `INR ${recordedValue.toLocaleString('en-IN')}` : 'Loading' }
          ].map((metric) => (
            <div key={metric.label} style={{ background: '#FFFFFF', border: '1px solid var(--border-cream)', borderRadius: '14px', padding: '14px 16px' }}>
              <div style={{ fontSize: '11px', color: 'var(--ink-muted)', marginBottom: '5px' }}>{metric.label}</div>
              <strong style={{ fontSize: '20px', color: 'var(--ink)' }}>{metric.value}</strong>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '12px', color: 'var(--ink-muted)', margin: '-12px 0 22px' }}>
          {ordersAvailable ? 'Based on your Cairn order records; excludes failed and cancelled orders. This is order value, not payment settlement.' : 'Buyer order data is connecting. Metrics will appear when your order records load.'}
        </p>

        {/* Filter Tabs */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '32px',
          borderBottom: '1px solid var(--border-cream)',
          paddingBottom: '12px'
        }}>
          {[
            { id: 'all', label: 'All' },
            { id: 'needs_ok', label: 'Needs my OK' },
            { id: 'active', label: 'In progress' },
            { id: 'dispatched', label: 'On the way' },
            { id: 'delivered', label: 'Delivered' },
            { id: 'placed', label: 'Placed' },
            { id: 'failed', label: 'Cancelled / not placed' }
          ].map((tab) => {
            const count = getCount(tab.id);
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '8px 18px',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: isActive ? 'var(--forest-green)' : '#FFFFFF',
                  color: isActive ? '#FFFFFF' : 'var(--ink)',
                  border: `1px solid ${isActive ? 'var(--forest-green)' : 'var(--border-cream)'}`,
                  fontSize: '13.5px',
                  fontWeight: isActive ? 600 : 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>{tab.label}</span>
                <span style={{
                  fontSize: '11px',
                  padding: '1px 6px',
                  borderRadius: '9999px',
                  backgroundColor: isActive ? 'rgba(255, 255, 255, 0.2)' : 'var(--bg-cream-subtle)',
                  color: isActive ? '#FFFFFF' : 'var(--ink-muted)'
                }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Orders List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {filteredOrders.length === 0 ? (
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              border: '1px solid var(--border-cream)',
              padding: '60px 24px',
              textAlign: 'center'
            }}>
              <FileCheck size={36} color="var(--ink-muted)" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', marginBottom: '6px' }}>{ordersAvailable ? 'No orders in this view' : 'Connecting your order records'}</h3>
              <p style={{ fontSize: '14px', color: 'var(--ink-secondary)' }}>{ordersAvailable ? 'All clear under your active shopping profile.' : 'Your activity summary and order history will appear when the buyer data loads.'}</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={order.id}
                className="cairn-card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '24px',
                  alignItems: 'center',
                  cursor: 'pointer'
                }}
                onClick={() => setSelectedOrderId(order.id)}
              >
                {/* Left: Product photo & Basic info */}
                <div style={{ display: 'flex', gap: '18px', alignItems: 'center' }}>
                  <img
                    src={order.image || '/assets/framework_laptop.jpg'}
                    alt={order.item}
                    onError={(e) => { e.currentTarget.src = '/assets/framework_laptop.jpg'; }}
                    style={{
                      width: '100px',
                      height: '100px',
                      borderRadius: '16px',
                      objectFit: 'cover',
                      backgroundColor: '#FAF5ED',
                      flexShrink: 0
                    }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '11.5px', fontFamily: 'monospace', color: 'var(--ink-muted)' }}>
                        #{order.id}
                      </span>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '9999px',
                        color: ['failed', 'rejected', 'cancelled'].includes(order.status) ? '#B91C1C' : 'var(--forest-green)',
                        background: ['failed', 'rejected', 'cancelled'].includes(order.status) ? '#FEE2E2' : 'var(--forest-green-light)'
                      }}>
                        {ORDER_STATUS_LABELS[order.status] || 'Status update pending'}
                      </span>
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', fontWeight: 600, color: 'var(--ink)', marginBottom: '4px' }}>
                      {order.item}
                    </h3>

                    <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginBottom: '6px' }}>
                      {order.subtitle}
                    </div>

                    <div style={{ fontSize: '17px', fontWeight: 700, color: 'var(--ink)' }}>
                      {order.price == null ? 'Price unavailable' : `INR ${Number(order.price).toLocaleString('en-IN')}`}
                    </div>
                  </div>
                </div>

                {/* Center: Friendly Status Line, Tracking Timeline & Mini Trust Receipt */}
                <div>
                  <OrderTimeline status={order.status} />
                  <div style={{
                    backgroundColor: 'var(--bg-cream-subtle)',
                    borderRadius: '14px',
                    padding: '12px 16px',
                    marginBottom: '12px',
                    fontSize: '13px',
                    color: 'var(--ink)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    {order.status === 'dispatched' ? <Truck size={16} color="var(--forest-green)" /> : null}
                    {ACTIVE_ORDER_STATUSES.includes(order.status) || order.status === 'needs_ok'
                      ? <Clock size={16} color="var(--butter-yellow-dark)" />
                      : null}
                    {order.status === 'delivered' || order.status === 'placed'
                      ? <CheckCircle2 size={16} color="var(--forest-green)" />
                      : null}
                    {['failed', 'rejected', 'cancelled'].includes(order.status)
                      ? <XCircle size={16} color="var(--coral-dark)" />
                      : null}

                    <span>
                      {getOrderStatusMessage(order)}
                    </span>
                  </div>

                  {/* Mini Trust Receipt Component */}
                  <TrustReceipt
                    id={order.id}
                    item={order.item}
                    price={order.price}
                    status={order.status}
                    stamps={order.stamps}
                    variant="mini"
                  />
                </div>

                {/* Right: Quick Action Pill */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', gap: '8px' }}>
                  <button
                    className="pill-button-secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOrderId(order.id);
                    }}
                    style={{ fontSize: '13.5px' }}
                  >
                    <span>View Full Trust Receipt</span>
                    <ChevronRight size={14} />
                  </button>

                  {order.status === 'needs_ok' && (
                    <button
                      className="pill-button-primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateToScreen('needs_ok');
                      }}
                      style={{ fontSize: '13px', padding: '8px 16px' }}
                    >
                      Authorize Now →
                    </button>
                  )}

                  {order.status === 'dispatched' && (
                    <button
                      className="pill-button-primary"
                      disabled={updatingOrderId === order.id}
                      onClick={(e) => handleConfirmDelivery(e, order)}
                      style={{ fontSize: '13px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <PackageCheck size={14} />
                      {updatingOrderId === order.id ? 'Updating…' : 'Confirm Delivery'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal: Full Trust Receipt Inspection */}
        {selectedOrder && (
          <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            backgroundColor: 'rgba(27, 27, 24, 0.5)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px'
          }} onClick={() => setSelectedOrderId(null)}>
            <div style={{ width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }} onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setSelectedOrderId(null)}
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  zIndex: 2,
                  color: 'var(--ink)',
                  background: '#FFFFFF',
                  borderRadius: '999px',
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px'
                }}
              >
                <span>Close</span>
                <X size={18} />
              </button>

              {receiptLoading ? (
                <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '32px', textAlign: 'center' }}>Loading trust receipt for #{selectedOrder.id}...</div>
              ) : (
                <>
                  {receiptError && <div role="status" style={{ background: '#FFFBEB', color: '#92400E', borderRadius: '10px', padding: '12px 16px', marginBottom: '12px' }}>{receiptError}</div>}
                  <TrustReceipt
                    id={selectedOrder.id}
                    item={receipt?.order?.product_name || selectedOrder.item}
                    price={receipt?.order?.price ?? selectedOrder.price}
                    status={receipt?.order?.status || selectedOrder.status}
                    authorizedAt={selectedOrder.timestamp}
                    paymentChannel={receipt?.order?.payment_status || selectedOrder.paymentChannel}
                    destination={receipt?.order?.destination || selectedOrder.destination}
                    sha256={receipt?.signature || receipt?.governance?.audit_hash || selectedOrder.sha256}
                    stamps={selectedOrder.stamps}
                    onShowToast={onShowToast}
                  />
                  {receipt && (
                    <div style={{ marginTop: '10px', background: '#FFFFFF', border: '1px solid var(--border-cream)', borderRadius: '12px', padding: '14px 16px', fontSize: '12px', color: 'var(--ink-secondary)', overflowWrap: 'anywhere' }}>
                      <strong style={{ color: 'var(--forest-green)' }}>Signed receipt | {receipt.signature_algorithm}</strong>
                      <div>Seller: {receipt.vendor?.store_name || selectedOrder.vendor_name || 'Not assigned'}</div>
                      <div>Receipt is for order #{receipt.order_id}; the signature identifies this receipt record.</div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
