/**
 * InventoryManager — Merchant can update stock quantities and prices
 * directly from the Cairn Studio dashboard.
 */
import React, { useState, useEffect, useMemo } from 'react';
import { Package, TrendingUp, AlertTriangle, CheckCircle2, Edit2, X, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchListings, updateListingStock, updateListingPrice } from '../../services/api';

export default function InventoryManager({ onShowToast, vendorId }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // { id, field: 'stock'|'price', value }
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchListings(vendorId || '');
      const arr = Array.isArray(data) ? data : (Array.isArray(data?.listings) ? data.listings : []);
      setListings(arr);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [vendorId]);

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return listings.filter((listing) => !query || `${listing.name || ''} ${listing.id || ''} ${listing.category || ''}`.toLowerCase().includes(query));
  }, [listings, search]);
  const pageCount = Math.max(1, Math.ceil(filteredListings.length / pageSize));
  const visibleListings = filteredListings.slice((page - 1) * pageSize, page * pageSize);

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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', fontWeight: 600, margin: '0 0 4px' }}>Inventory</h3>
          <span style={{ fontSize: '11px', color: 'var(--ink-secondary)' }}>{filteredListings.length} of {listings.length} listings</span>
        </div>
        <label style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, color: 'var(--ink-muted)' }} />
          <input aria-label="Search inventory" type="search" placeholder="Find a product" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} style={{ width: '170px', padding: '8px 10px 8px 31px', border: '1px solid var(--border-cream)', borderRadius: '9px', background: '#fff', fontSize: '12px' }} />
        </label>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {visibleListings.map((listing) => {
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
      {filteredListings.length === 0 && <div style={{ padding: '18px 10px', textAlign: 'center', color: 'var(--ink-muted)', fontSize: '12px' }}>No products match that search.</div>}
      {pageCount > 1 && <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-cream-subtle)' }}>
        <span style={{ color: 'var(--ink-muted)', fontSize: '11px' }}>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filteredListings.length)} of {filteredListings.length}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button type="button" aria-label="Previous inventory page" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))} style={{ display: 'grid', placeItems: 'center', width: 29, height: 29, border: '1px solid var(--border-cream)', borderRadius: 8, background: '#fff', color: 'var(--forest-green)', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? .45 : 1 }}><ChevronLeft size={14} /></button>
          <span style={{ minWidth: 42, textAlign: 'center', color: 'var(--ink-secondary)', fontSize: '11px' }}>{page} / {pageCount}</span>
          <button type="button" aria-label="Next inventory page" disabled={page === pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} style={{ display: 'grid', placeItems: 'center', width: 29, height: 29, border: '1px solid var(--border-cream)', borderRadius: 8, background: '#fff', color: 'var(--forest-green)', cursor: page === pageCount ? 'not-allowed' : 'pointer', opacity: page === pageCount ? .45 : 1 }}><ChevronRight size={14} /></button>
        </div>
      </div>}
    </div>
  );
}
