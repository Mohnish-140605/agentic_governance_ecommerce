/**
 * ProductDetailModal — Full-screen drawer showing product details, vendor offers,
 * governance status, delivery estimate, and add-to-cart action.
 */
import React, { useState, useEffect } from 'react';
import {
  X, ShieldCheck, Truck, Package, Star, AlertTriangle,
  CheckCircle2, Clock, ShoppingBag, MapPin, Zap
} from 'lucide-react';
import { fetchProductDetail, fetchDeliveryEstimate, addToCart } from '../services/api';

const GOV_COLORS = {
  AUTO_EXECUTE: { bg: '#E8F5E9', color: '#2E7D32', label: 'Within Budget' },
  HUMAN_APPROVAL: { bg: '#FFF8E1', color: '#F57F17', label: 'Needs Your OK' },
  BLOCK: { bg: '#FFEBEE', color: '#C62828', label: 'Governance Block' },
};

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
  currentUser,
  currentLocation,
  onAddToCart,
  onShowToast,
  onNavigateToScreen,
}) {
  const [detail, setDetail] = useState(null);
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    if (!isOpen || !product) return;
    setLoading(true);
    setDetail(null);
    setDelivery(null);

    const locParams = currentLocation
      ? { locality: currentLocation.locality, lat: currentLocation.lat, lng: currentLocation.lng }
      : {};

    Promise.all([
      fetchProductDetail(product.id, locParams).catch(() => null),
      fetchDeliveryEstimate(product.id, locParams).catch(() => null),
    ]).then(([d, del]) => {
      setDetail(d);
      setDelivery(del);
      setLoading(false);
    });
  }, [isOpen, product, currentLocation]);

  if (!isOpen || !product) return null;

  const displayProduct = detail || product;
  const govDecision = displayProduct.governance?.decision || 'AUTO_EXECUTE';
  const govStyle = GOV_COLORS[govDecision] || GOV_COLORS.AUTO_EXECUTE;
  const price = Number(displayProduct.price || 0);
  const userId = currentUser?.id || 'usr_priya';

  const handleAddToCart = async () => {
    setAddingToCart(true);
    try {
      await addToCart(userId, {
        product_id: product.id,
        product_name: displayProduct.name || product.name,
        price,
        quantity: 1,
        specs: displayProduct.specs || product.specs || '',
        merchant: displayProduct.merchant || displayProduct.partner || product.partner || '',
        category: displayProduct.category || product.category || '',
      });
      onAddToCart && onAddToCart({
        id: product.id,
        item: displayProduct.name || product.name,
        price,
        image: product.image || '/assets/hero_shopper.jpg',
        status: 'placed',
      });
      onShowToast && onShowToast(`${displayProduct.name || product.name} added to cart`, 'success');
      onClose();
    } catch (err) {
      onShowToast && onShowToast(err.message || 'Could not add to cart', 'error');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleAskAria = () => {
    onClose();
    onNavigateToScreen && onNavigateToScreen('chat');
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        backgroundColor: 'rgba(27, 27, 24, 0.5)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%', maxWidth: '600px',
          maxHeight: '92vh',
          backgroundColor: '#FBF7F0',
          borderRadius: '24px 24px 0 0',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 -8px 48px rgba(0,0,0,0.18)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px 16px',
          borderBottom: '1px solid var(--border-cream)',
          backgroundColor: '#FFFFFF',
        }}>
          <div>
            <div style={{
              fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em',
              textTransform: 'uppercase', color: 'var(--forest-green)', marginBottom: '2px'
            }}>
              <ShieldCheck size={11} style={{ display: 'inline', marginRight: '4px' }} />
              Governed Product Detail
            </div>
            <h2 style={{
              fontFamily: 'var(--font-serif)', fontSize: '20px', fontWeight: 600,
              color: 'var(--ink)', margin: 0,
            }}>
              {displayProduct.name || product.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: '8px', borderRadius: '50%',
              background: 'var(--bg-cream-subtle)', border: 'none', cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[1, 2, 3].map((i) => (
                <div key={i} style={{
                  height: '64px', borderRadius: '12px',
                  background: 'linear-gradient(90deg, #f0ebe2 25%, #e8e0d4 50%, #f0ebe2 75%)',
                  animation: 'pulse 1.5s infinite',
                }} />
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              {/* Price & Governance */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                flexWrap: 'wrap', gap: '12px',
              }}>
                <div>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--forest-green)' }}>
                    ₹{price.toLocaleString('en-IN')}
                  </div>
                  {displayProduct.merchant && (
                    <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                      by {displayProduct.merchant || displayProduct.partner}
                    </div>
                  )}
                </div>
                <div style={{
                  padding: '6px 14px', borderRadius: 'var(--radius-pill)',
                  backgroundColor: govStyle.bg, color: govStyle.color,
                  fontSize: '12px', fontWeight: 700,
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}>
                  {govDecision === 'AUTO_EXECUTE' && <CheckCircle2 size={13} />}
                  {govDecision === 'HUMAN_APPROVAL' && <Clock size={13} />}
                  {govDecision === 'BLOCK' && <AlertTriangle size={13} />}
                  {govStyle.label}
                </div>
              </div>

              {/* Specs */}
              {displayProduct.specs && (
                <div style={{
                  backgroundColor: '#FFFFFF', borderRadius: '14px',
                  padding: '14px 16px', border: '1px solid var(--border-cream)',
                }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--ink-muted)', marginBottom: '6px', textTransform: 'uppercase' }}>
                    Specifications
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--ink)', lineHeight: 1.6 }}>
                    {displayProduct.specs}
                  </div>
                </div>
              )}

              {/* Delivery Estimate */}
              {delivery && delivery.available && (
                <div style={{
                  backgroundColor: '#E8F5E9', borderRadius: '14px',
                  padding: '14px 16px', border: '1px solid #C8E6C9',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Truck size={16} style={{ color: '#2E7D32' }} />
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#1B5E20' }}>
                        {delivery.estimated_delivery}
                      </div>
                      <div style={{ fontSize: '12px', color: '#388E3C' }}>
                        {delivery.nearest_vendor?.name} · {delivery.nearest_vendor?.distance_km?.toFixed(1)} km away
                        {delivery.vendor_count > 1 && ` · ${delivery.vendor_count} vendors available`}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {delivery && !delivery.available && (
                <div style={{
                  backgroundColor: '#FFF8E1', borderRadius: '14px',
                  padding: '14px 16px', border: '1px solid #FFE082',
                }}>
                  <div style={{ fontSize: '13px', color: '#795548' }}>
                    <MapPin size={13} style={{ display: 'inline', marginRight: '4px' }} />
                    {delivery.message}
                  </div>
                </div>
              )}

              {/* Stock */}
              {displayProduct.stock != null && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--ink-secondary)' }}>
                  <Package size={14} />
                  {Number(displayProduct.stock) > 0
                    ? <span><strong style={{ color: 'var(--forest-green)' }}>{displayProduct.stock} units</strong> in stock</span>
                    : <span style={{ color: '#C62828', fontWeight: 600 }}>Out of stock</span>}
                </div>
              )}

              {/* Vendor Offers */}
              {displayProduct.vendor_offers?.length > 0 && (
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Nearby Vendors
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {displayProduct.vendor_offers.slice(0, 3).map((v, i) => (
                      <div key={i} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        backgroundColor: '#FFFFFF', borderRadius: '12px',
                        padding: '10px 14px', border: '1px solid var(--border-cream)',
                        fontSize: '13px',
                      }}>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{v.store_name || v.vendor_id}</div>
                          <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                            {v.distance_km?.toFixed(1)} km · {v.locality}
                          </div>
                        </div>
                        <div style={{ fontWeight: 700, color: 'var(--forest-green)' }}>
                          ₹{((v.price_paise || 0) / 100).toLocaleString('en-IN')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Governance reason */}
              {displayProduct.governance?.reason_text && govDecision !== 'AUTO_EXECUTE' && (
                <div style={{
                  backgroundColor: govStyle.bg, borderRadius: '12px',
                  padding: '12px 14px', border: `1px solid ${govStyle.color}44`,
                }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: govStyle.color, marginBottom: '4px' }}>
                    Governance Note
                  </div>
                  <div style={{ fontSize: '13px', color: govStyle.color }}>
                    {displayProduct.governance.reason_text}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--border-cream)',
          backgroundColor: '#FFFFFF',
          display: 'flex', gap: '12px',
        }}>
          <button
            onClick={handleAddToCart}
            disabled={addingToCart || loading || (detail?.stock === 0)}
            style={{
              flex: 1, padding: '14px',
              backgroundColor: 'var(--forest-green)', color: '#FFFFFF',
              border: 'none', borderRadius: 'var(--radius-pill)',
              fontSize: '14px', fontWeight: 700, cursor: 'pointer',
              opacity: (addingToCart || loading || detail?.stock === 0) ? 0.6 : 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}
          >
            <ShoppingBag size={16} />
            {addingToCart ? 'Adding…' : 'Add to Cart'}
          </button>
          <button
            onClick={handleAskAria}
            style={{
              flex: 1, padding: '14px',
              backgroundColor: 'transparent', color: 'var(--forest-green)',
              border: '2px solid var(--forest-green)', borderRadius: 'var(--radius-pill)',
              fontSize: '14px', fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}
          >
            <Zap size={16} />
            Ask Aria
          </button>
        </div>
      </div>
    </div>
  );
}
