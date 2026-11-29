/**
 * InventoryManager — Merchant can update stock quantities and prices
 * directly from the Cairn Studio dashboard.
 */
import React, { useState, useEffect } from 'react';
import { Package, TrendingUp, AlertTriangle, CheckCircle2, Edit2, X } from 'lucide-react';
import { fetchListings, updateListingStock, updateListingPrice } from '../../services/api';

export default function InventoryManager({ onShowToast, vendorId }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // { id, field: 'stock'|'price', value }
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchListings();
      const arr = Array.isArray(data) ? data : (Array.isArray(data?.listings) ? data.listings : []);
      // If vendorId provided, filter to that vendor only
      setListings(vendorId ? arr.filter(l => l.vendor_id === vendorId) : arr);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [vendorId]);

  const startEdit = (listing, field) => {
    setEditing({ id: listing.id, field, value: field === 'stock' ? listing.stock : listing.price });
  };

  const cancelEdit = () => setEditing(null);

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const val = Number(editing.value);
      if (isNaN(val) || val < 0) {
        onShowToast?.('Please enter a valid number.', 'error');
        return;
      }
      if (editing.field === 'stock') {
        await updateListingStock(editing.id, Math.round(val));
        onShowToast?.('Stock updated successfully.', 'success');
      } else {
        await updateListingPrice(editing.id, val);
        onShowToast?.('Price updated and approved by governance.', 'success');
      }
      setEditing(null);
      await load();
    } catch (err) {
      onShowToast?.(err.message || 'Update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const getStockColor = (stock) => {
    if (stock === 0) return '#C62828';
    if (stock <= 5) return '#F57F17';
    return '#2E7D32';
  };

  if (loading) return (
    <div style={{ padding: '24px', textAlign: 'center', color: 'var(--ink-secondary)' }}>
      Loading inventory…
    </div>
  );

  if (listings.length === 0) return (
    <div style={{ padding: '32px', textAlign: 'center' }}>
      <Package size={36} style={{ color: 'var(--ink-muted)', marginBottom: '12px' }} />
      <div style={{ fontSize: '15px', color: 'var(--ink-secondary)' }}>
        No listings found. Upload a PDF catalog to populate your inventory.
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', fontWeight: 600, margin: 0 }}>
          Inventory Management
        </h3>
        <span style={{ fontSize: '12px', color: 'var(--ink-secondary)' }}>
          {listings.length} listings
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {listings.map((listing) => {
          const isEditingStock = editing?.id === listing.id && editing?.field === 'stock';
          const isEditingPrice = editing?.id === listing.id && editing?.field === 'price';
          const stockColor = getStockColor(Number(listing.stock));

          return (
            <div key={listing.id} style={{
              backgroundColor: '#FFFFFF', borderRadius: '14px',
              padding: '14px 16px', border: '1px solid var(--border-cream)',
              display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap',
            }}>
              {/* Product info */}
              <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--ink)', marginBottom: '2px' }}>
                  {listing.name}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                  {listing.id} · {listing.category}
                </div>
              </div>

              {/* Stock */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isEditingStock ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input
                      type="number"
                      min="0"
                      value={editing.value}
                      onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                      style={{
                        width: '72px', padding: '6px 10px', borderRadius: '8px',
                        border: '1px solid var(--forest-green)', fontSize: '13px',
                        fontFamily: 'var(--font-sans)',
                      }}
                      autoFocus
                    />
                    <button onClick={saveEdit} disabled={saving} style={{
                      padding: '6px 10px', borderRadius: '8px', border: 'none',
                      backgroundColor: 'var(--forest-green)', color: '#fff',
                      fontSize: '12px', cursor: 'pointer',
                    }}>
                      <CheckCircle2 size={13} />
                    </button>
                    <button onClick={cancelEdit} style={{
                      padding: '6px 8px', borderRadius: '8px', border: '1px solid var(--border-cream)',
                      background: '#fff', cursor: 'pointer',
                    }}>
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Package size={13} style={{ color: stockColor }} />
                    <span style={{ fontSize: '14px', fontWeight: 700, color: stockColor }}>
                      {listing.stock} units
                    </span>
                    {Number(listing.stock) === 0 && (
                      <AlertTriangle size={12} style={{ color: '#C62828' }} />
                    )}
                    <button onClick={() => startEdit(listing, 'stock')} style={{
                      padding: '4px 6px', border: 'none', background: 'transparent',
                      cursor: 'pointer', color: 'var(--ink-muted)',
                    }}>
                      <Edit2 size={12} />
                    </button>
                  </div>
                )}
              </div>

              {/* Price */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isEditingPrice ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>₹</span>
                    <input
                      type="number"
                      min="1"
                      value={editing.value}
                      onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                      style={{
                        width: '90px', padding: '6px 10px', borderRadius: '8px',
                        border: '1px solid var(--forest-green)', fontSize: '13px',
                        fontFamily: 'var(--font-sans)',
                      }}
                      autoFocus
                    />
                    <button onClick={saveEdit} disabled={saving} style={{
                      padding: '6px 10px', borderRadius: '8px', border: 'none',
                      backgroundColor: 'var(--forest-green)', color: '#fff',
                      fontSize: '12px', cursor: 'pointer',
                    }}>
                      <CheckCircle2 size={13} />
                    </button>
                    <button onClick={cancelEdit} style={{
                      padding: '6px 8px', borderRadius: '8px', border: '1px solid var(--border-cream)',
                      background: '#fff', cursor: 'pointer',
                    }}>
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <TrendingUp size={13} style={{ color: 'var(--forest-green)' }} />
                    <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--forest-green)' }}>
                      ₹{Number(listing.price).toLocaleString('en-IN')}
                    </span>
                    <button onClick={() => startEdit(listing, 'price')} style={{
                      padding: '4px 6px', border: 'none', background: 'transparent',
                      cursor: 'pointer', color: 'var(--ink-muted)',
                    }}>
                      <Edit2 size={12} />
                    </button>
                  </div>
                )}
              </div>

              {/* Status badge */}
              <div style={{
                fontSize: '11px', fontWeight: 700,
                padding: '3px 10px', borderRadius: 'var(--radius-pill)',
                backgroundColor: Number(listing.stock) > 0 ? '#E8F5E9' : '#FFEBEE',
                color: Number(listing.stock) > 0 ? '#2E7D32' : '#C62828',
              }}>
                {Number(listing.stock) > 0 ? 'Active' : 'OOS'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
