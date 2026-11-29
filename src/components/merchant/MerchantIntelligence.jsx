import React from 'react';
import {
  Package,
  TrendingUp,
  Users,
  ArrowRight,
  Bot
} from 'lucide-react';

const buildInsightCategories = (listings, orders, isAvailable) => {
  const products = Array.isArray(listings) ? listings : [];
  const recordedOrders = Array.isArray(orders) ? orders : [];
  const incompleteListings = products.filter((product) => String(product.specs || '').trim().length < 24);
  const lowStockProducts = products.filter((product) => {
    const stock = Number(product.stock);
    return stock > 0 && stock <= 5;
  });
  const recordedSalesOrders = recordedOrders.filter((order) => ['placed', 'allocated', 'acknowledged', 'accepted', 'preparing', 'dispatched', 'delivered'].includes(order.status));
  const salesByProduct = recordedSalesOrders.reduce((totals, order) => {
    const name = order.product_name || order.item;
    if (name) totals[name] = (totals[name] || 0) + 1;
    return totals;
  }, {});
  const bestSeller = Object.entries(salesByProduct).sort((a, b) => b[1] - a[1])[0];
  const openOrders = recordedOrders.filter((order) => ['allocated', 'acknowledged', 'accepted', 'preparing'].includes(order.status));

  const insight = (title, description, action) => ({ title, description, action });
  return [
    {
      id: 'listing_quality',
      title: 'Listing Quality',
      icon: Package,
      iconBg: 'var(--forest-green-light)',
      iconColor: 'var(--forest-green)',
      insights: !isAvailable
        ? [insight('Catalog data unavailable', 'Reconnect to the backend to review listing quality.', 'Refresh data')]
        : incompleteListings.length
          ? [insight(
            `${incompleteListings.length} product${incompleteListings.length === 1 ? '' : 's'} need more details`,
            `Add clear specifications for ${incompleteListings.slice(0, 3).map((product) => product.name).join(', ')} so buyers can compare products confidently.`,
            'Improve listings'
          )]
          : products.length
            ? [insight('Product details are complete', 'Keep specifications and stock accurate so buyer recommendations stay relevant.', 'Review catalog')]
            : [insight('Upload your product catalog', 'Publish products to make them discoverable to buyers and enable catalog-based recommendations.', 'Upload catalog')]
    },
    {
      id: 'sales_inventory',
      title: 'Sales & Inventory',
      icon: TrendingUp,
      iconBg: 'var(--butter-yellow-light)',
      iconColor: 'var(--butter-yellow-dark)',
      insights: !isAvailable
        ? [insight('Sales data unavailable', 'Reconnect to the backend to review sales and inventory.', 'Refresh data')]
        : [
          ...lowStockProducts.slice(0, 2).map((product) => insight(
            `Restock ${product.name}`,
            `Only ${product.stock} left. Review stock levels to prevent missed orders.`,
            'Review inventory'
          )),
          ...(bestSeller
            ? [insight(
              `Top seller: ${bestSeller[0]}`,
              `${bestSeller[1]} recorded order${bestSeller[1] === 1 ? '' : 's'}. Keep stock available and use its details to inform similar listings.`,
              'View sales'
            )]
            : [insight(
              'No order activity recorded yet',
              'Use specific product names, complete specifications, and accurate inventory to help buyers find the right products.',
              'Improve product discovery'
            )])
        ]
    },
    {
      id: 'customer_ops',
      title: 'Customer & Operations',
      icon: Users,
      iconBg: 'var(--coral-light)',
      iconColor: 'var(--coral)',
      insights: !isAvailable
        ? [insight('Order data unavailable', 'Reconnect to the backend to review order activity.', 'Refresh data')]
        : openOrders.length
          ? [insight(
            `${openOrders.length} order${openOrders.length === 1 ? '' : 's'} need fulfilment`,
            'Acknowledge and process open orders promptly to meet delivery commitments.',
            'Review orders'
          )]
          : [insight(
            'No open fulfilment requests',
            `${recordedSalesOrders.length} order${recordedSalesOrders.length === 1 ? '' : 's'} recorded. Keep dispatch and stock information up to date.`,
            'View orders'
          )]
    }
  ];
};

export default function MerchantIntelligence({ listings = [], orders = [], isAvailable = true, onViewInsights }) {
  const categories = buildInsightCategories(listings, orders, isAvailable);

  return (
    <div style={{ marginTop: '0', minWidth: 0, width: '100%' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <Bot size={18} color="var(--forest-green)" />
            <span style={{
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--forest-green)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              Catalog & sales data
            </span>
          </div>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '24px',
            fontWeight: 600,
            color: 'var(--ink)',
            marginBottom: '4px'
          }}>
            Merchant Intelligence
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--ink-secondary)' }}>
            Practical suggestions based on your listings, stock, and recorded orders
          </p>
        </div>
      </div>

      {/* Insight Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: '20px'
      }}>
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <div
              key={category.id}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--border-cream)',
                borderRadius: '16px',
                padding: '20px',
                minWidth: 0,
                transition: 'all 0.2s ease'
              }}
            >
              {/* Category Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '20px'
              }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: category.iconBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon size={22} color={category.iconColor} />
                </div>
                <div>
                  <h3 style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    color: 'var(--ink)',
                    marginBottom: '2px'
                  }}>
                    {category.title}
                  </h3>
                  <p style={{
                    fontSize: '12px',
                    color: 'var(--ink-muted)'
                  }}>
                    {category.insights.length} {category.insights.length === 1 ? 'insight' : 'insights'}
                  </p>
                </div>
              </div>

              {/* Insights List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {category.insights.map((insight, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '14px',
                      backgroundColor: 'var(--bg-cream-subtle)',
                      borderRadius: '10px',
                      border: '1px solid var(--border-cream-subtle)'
                    }}
                  >
                    <div style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      overflowWrap: 'anywhere',
                      color: 'var(--ink)',
                      marginBottom: '4px'
                    }}>
                      {insight.title}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: 'var(--ink-secondary)',
                      lineHeight: 1.5,
                      overflowWrap: 'anywhere',
                      marginBottom: '10px'
                    }}>
                      {insight.description}
                    </div>
                    <button
                      onClick={() => onViewInsights && onViewInsights(category.id, insight)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '6px 10px',
                        backgroundColor: 'transparent',
                        border: 'none',
                        color: 'var(--forest-green)',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {insight.action}
                      <ArrowRight size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
