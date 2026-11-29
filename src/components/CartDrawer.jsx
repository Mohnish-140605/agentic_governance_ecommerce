import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, Clock, CheckCircle2, Trash2, ShoppingBag } from 'lucide-react';
import { fetchCart, removeFromCart, clearCart } from '../services/api';

export default function CartDrawer({
  isOpen,
  onClose,
  orders,
  currentUser,
  onShowToast,
  onNavigateToScreen
}) {
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [loadingCart, setLoadingCart] = useState(false);

  const userId = currentUser?.id || 'usr_priya';

  const loadCart = async () => {
    setLoadingCart(true);
    try {
      const data = await fetchCart(userId);
      if (data && Array.isArray(data.items)) {
        setCartItems(data.items);
        setCartTotal(Number(data.total || 0));
      }
    } catch {
      // ignore offline
    } finally {
      setLoadingCart(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadCart();
    }
  }, [isOpen, userId]);

  const handleRemoveItem = async (productId) => {
    try {
      await removeFromCart(userId, productId);
      onShowToast?.('Item removed from cart', 'info');
      await loadCart();
    } catch (err) {
      onShowToast?.(err.message || 'Failed to remove item', 'error');
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCart(userId);
      setCartItems([]);
      setCartTotal(0);
      onShowToast?.('Cart cleared', 'info');
    } catch {
      onShowToast?.('Could not clear cart', 'error');
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      backgroundColor: 'rgba(27, 27, 24, 0.45)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      justifyContent: 'flex-end',
      animation: 'fadeIn 0.2s ease'
    }} onClick={onClose}>
      <div 
        style={{
          width: '100%',
          maxWidth: 'min(440px, 100vw)',
          height: '100%',
          backgroundColor: '#FFFFFF',
          boxShadow: 'var(--shadow-warm-float)',
          display: 'flex',
          flexDirection: 'column',
          padding: 'clamp(20px, 4vw, 28px)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', fontWeight: 600 }}>Active Curation Bag</div>
            <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>Controlled by your deterministic spending rules</div>
          </div>
          <button onClick={onClose} style={{ padding: '8px', borderRadius: '50%', background: 'var(--bg-cream-subtle)' }}>
            <X size={18} />
          </button>
        </div>

        {/* Saved Cart Items + Orders in bag / pending hold */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {cartItems.length > 0 && (
            <div style={{
              borderRadius: '16px',
              border: '1px solid var(--forest-green-border, #BBF7D0)',
              padding: '14px',
              backgroundColor: '#F0FDF4'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: 'var(--forest-green)', textTransform: 'uppercase' }}>
                  <ShoppingBag size={14} />
                  <span>Saved Cart ({cartItems.length})</span>
                </div>
                <button
                  onClick={handleClearCart}
                  style={{ fontSize: '11px', color: '#B91C1C', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                >
                  Clear all
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {cartItems.map((item) => (
                  <div key={item.product_id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    gap: '10px', backgroundColor: '#FFFFFF', padding: '10px 12px', borderRadius: '10px',
                    border: '1px solid var(--border-cream)'
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.product_name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--forest-green)', fontWeight: 700 }}>
                        ₹{Number(item.price || 0).toLocaleString('en-IN')} × {item.quantity || 1}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.product_id)}
                      title="Remove from cart"
                      style={{ padding: '6px', borderRadius: '8px', border: 'none', background: '#FEF2F2', color: '#B91C1C', cursor: 'pointer' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #DCFCE7', fontSize: '13.5px', fontWeight: 700 }}>
                <span>Cart Subtotal</span>
                <span style={{ color: 'var(--forest-green)' }}>₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}
          {loadingCart && cartItems.length === 0 && (
            <div style={{ fontSize: '12px', color: 'var(--ink-muted)', textAlign: 'center', padding: '8px' }}>
              Syncing saved cart…
            </div>
          )}
          {orders.map((order) => (
            <div 
              key={order.id}
              style={{
                borderRadius: '16px',
                border: '1px solid var(--border-cream)',
                padding: '16px',
                backgroundColor: 'var(--bg-card-subtle)'
              }}
            >
              <div style={{ display: 'flex', gap: '12px', marginBottom: '10px' }}>
                <img 
                  src={order.image} 
                  alt={order.item} 
                  style={{ width: '60px', height: '60px', borderRadius: '10px', objectFit: 'cover' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink)' }}>{order.item}</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--forest-green)' }}>
                    ₹{order.price.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>{order.id}</div>
                </div>
              </div>

              {/* Status pill & action */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid var(--border-cream)' }}>
                {order.status === 'needs_ok' && (
                  <>
                    <span className="badge-review">
                      <Clock size={12} />
                      Hold active
                    </span>
                    <button 
                      className="pill-button-primary"
                      style={{ padding: '6px 14px', fontSize: '12px' }}
                      onClick={() => {
                        onNavigateToScreen('needs_ok');
                        onClose();
                      }}
                    >
                      Review OK
                    </button>
                  </>
                )}

                {order.status === 'placed' && (
                  <>
                    <span className="badge-placed">
                      <CheckCircle2 size={12} />
                      Settled
                    </span>
                    <button 
                      className="pill-button-secondary"
                      style={{ padding: '6px 14px', fontSize: '12px' }}
                      onClick={() => {
                        onNavigateToScreen('orders');
                        onClose();
                      }}
                    >
                      Receipt
                    </button>
                  </>
                )}

                {order.status === 'failed' && (
                  <>
                    <span className="badge-failed">Paused</span>
                    <button 
                      className="pill-button-secondary"
                      style={{ padding: '6px 14px', fontSize: '12px' }}
                      onClick={() => {
                        onNavigateToScreen('not_placed');
                        onClose();
                      }}
                    >
                      Alternatives
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Guarantee */}
        <div style={{
          paddingTop: '20px',
          borderTop: '1px solid var(--border-cream)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--forest-green)', fontWeight: 600 }}>
            <ShieldCheck size={16} />
            <span>Zero-overrun guarantee enforced</span>
          </div>
          <button 
            className="pill-button-primary" 
            style={{ width: '100%' }}
            onClick={() => {
              onNavigateToScreen('explore');
              onClose();
            }}
          >
            Ask Aria to order anything
          </button>
        </div>
      </div>
    </div>
  );
}
