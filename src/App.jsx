import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import NotificationsCentre from './components/NotificationsCentre';
import Footer from './components/Footer';
import AskAriaFab from './components/AskAriaFab';
import CommandPalette from './components/CommandPalette';
import CartDrawer from './components/CartDrawer';
import Toast from './components/Toast';
import GoogleAuthModal from './components/GoogleAuthModal';
import LocationModal from './components/LocationModal';
import AddListingModal from './components/AddListingModal';
import SellerOrderView from './components/SellerOrderView';

import LandingPage from './pages/LandingPage';
import BuyerLoginPage from './pages/BuyerLoginPage';
import MerchantLoginPage from './pages/MerchantLoginPage';

import Screen1_Home from './screens/Screen1_Home';
import Screen3_NeedsOK from './screens/Screen3_NeedsOK';
import Screen4_NotPlaced from './screens/Screen4_NotPlaced';
import Screen5_Orders from './screens/Screen5_Orders';
import Screen6_Rules from './screens/Screen6_Rules';
import Screen7_SellerHub from './screens/Screen7_SellerHub';
import Screen8_StoreHealth from './screens/Screen8_StoreHealth';
import Screen9_HowAriaWorks from './screens/Screen9_Tutorial';
import Screen10_Settings from './screens/Screen10_Settings';

import { INITIAL_RULES } from './data/mockData';
import { DEFAULT_USER, POPULAR_LOCATIONS } from './data/navigation';
import {
  fetchOrders,
  updatePolicyRules,
  sendHumanApproval
} from './services/api';

// ─── Session persistence helpers ────────────────────────────────────────────
const SESSION_KEYS = {
  buyer: 'cairn_buyer_session',
  merchant: 'cairn_merchant_session',
  appState: 'cairn_app_state'
};

function loadSession(role) {
  try {
    const raw = localStorage.getItem(SESSION_KEYS[role]);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(role, user) {
  if (user) localStorage.setItem(SESSION_KEYS[role], JSON.stringify(user));
  else localStorage.removeItem(SESSION_KEYS[role]);
}

function loadAppState() {
  return localStorage.getItem(SESSION_KEYS.appState) || 'landing';
}

function saveAppState(state) {
  localStorage.setItem(SESSION_KEYS.appState, state);
}

function mapBackendOrders(backendOrders) {
  return backendOrders.map((order) => {
    const createdAt = Number(order.created_at);
    return {
      id: order.id,
      user_id: order.user_id,
      item: order.product_name,
      subtitle: order.specs,
      price: order.price == null ? null : Number(order.price),
      status: order.status,
      timestamp: Number.isFinite(createdAt) && createdAt > 0
        ? new Date(createdAt * 1000).toLocaleString()
        : 'Time unavailable',
      merchant: order.merchant,
      vendor_id: order.vendor_id,
      vendor_name: order.vendor_name,
      vendor_locality: order.vendor_locality,
      distance_km: order.distance_km,
      carrier_name: order.carrier_name,
      tracking_ref: order.tracking_ref,
      destination: order.destination,
      flagReason: order.flag_reason,
      sha256: order.sha256,
      stamps: order.stamps,
      paymentChannel: order.payment_channel || order.paymentChannel || 'Not connected in this demo',
      image: order.image || null,
      created_at: order.created_at
    };
  });
}

// ─── Determine initial app state from persisted sessions ───────────────────
function resolveInitialState() {
  const persisted = loadAppState();
  // Validate that the persisted state still has a valid session
  if (persisted === 'buyer_app' && loadSession('buyer')) return 'buyer_app';
  if (persisted === 'merchant_app' && loadSession('merchant')) return 'merchant_app';
  return 'landing';
}

export default function App() {
  // ── Top-level app flow state ────────────────────────────────────────────
  // 'landing' | 'buyer_login' | 'merchant_login' | 'buyer_app' | 'merchant_app'
  const [appState, setAppState] = useState(resolveInitialState);

  // Role & Dashboard Mode derived from appState
  const dashboardMode = appState === 'merchant_app' ? 'seller' : 'customer';

  const [activeScreen, setActiveScreen] = useState(() => {
    return appState === 'merchant_app' ? 'seller_hub' : 'explore';
  });

  const [rules, setRules] = useState(INITIAL_RULES);
  const [orders, setOrders] = useState([]);
  const [buyerOrdersAvailable, setBuyerOrdersAvailable] = useState(false);
  const [listingsRefreshVersion, setListingsRefreshVersion] = useState(0);
  const [chatPrompt, setChatPrompt] = useState('');
  const [guardrailItem, setGuardrailItem] = useState({
    name: '',
    price: null,
    merchant: '',
    monthlyCap: INITIAL_RULES.monthlyCap,
    shopperId: '',
    ticketRef: '',
    reason: ''
  });

  // Modals state
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [googleAuthOpen, setGoogleAuthOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [addListingModalOpen, setAddListingModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // ── Authenticated User (loaded from role-specific session) ─────────────
  const [currentUser, setCurrentUser] = useState(() => {
    if (appState === 'buyer_app') return loadSession('buyer') || DEFAULT_USER;
    if (appState === 'merchant_app') return loadSession('merchant') || DEFAULT_USER;
    return DEFAULT_USER;
  });
  const [merchantVendorId, setMerchantVendorId] = useState(
    () => currentUser?.vendor_id || 'VEN-BLR-001'
  );
  const buyerOrdersRequestRef = useRef(0);
  const buyerId = currentUser?.role === 'merchant' ? null : currentUser?.id;

  // Live Location
  const [currentLocation, setCurrentLocation] = useState(() => {
    try {
      const saved = localStorage.getItem('cairn_location');
      return saved ? JSON.parse(saved) : POPULAR_LOCATIONS[0];
    } catch {
      return POPULAR_LOCATIONS[0];
    }
  });

  // ── Persist appState whenever it changes ───────────────────────────────
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // ── Refresh buyer orders after marketplace events ───────────────────────
  const refreshBuyerOrders = useCallback(async () => {
    if (!buyerId) return;
    const requestId = ++buyerOrdersRequestRef.current;
    try {
      const backendOrders = await fetchOrders(buyerId);
      if (requestId === buyerOrdersRequestRef.current && Array.isArray(backendOrders)) {
        setOrders(mapBackendOrders(backendOrders));
        setBuyerOrdersAvailable(true);
      }
    } catch (error) {
      console.error('[Buyer orders] Failed to refresh orders:', error);
    }
  }, [buyerId]);

  useEffect(() => {
    if (!buyerId) return undefined;
    refreshBuyerOrders();
    const refreshTimer = window.setInterval(refreshBuyerOrders, 30000);
    return () => {
      buyerOrdersRequestRef.current += 1;
      window.clearInterval(refreshTimer);
    };
  }, [buyerId, refreshBuyerOrders]);

  const handleMarketplaceEvent = useCallback((event) => {
    if (!buyerId) return;
    if (['ORDER_CREATED', 'VENDOR_ACKNOWLEDGED', 'VENDOR_ACCEPTED',
      'VENDOR_REJECTED', 'VENDOR_REASSIGNED', 'ORDER_PREPARING',
      'ORDER_DISPATCHED', 'ORDER_DELIVERED', 'PRICE_CHANGE_PROPOSED',
      'BUYER_APPROVED', 'BUYER_REJECTED'].includes(event.type)) {
      refreshBuyerOrders();
    }
  }, [buyerId, refreshBuyerOrders]);

  // ── Global keyboard shortcut for ⌘K ───────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
  };

  // ── Navigation: landing → buyer or merchant login ──────────────────────
  const handleSelectBuyer = () => setAppState('buyer_login');
  const handleSelectMerchant = () => setAppState('merchant_login');
  const handleBackToLanding = () => setAppState('landing');

  // ── Buyer sign-in handler ──────────────────────────────────────────────
  const handleBuyerSignIn = (user) => {
    const enriched = { ...user, role: 'buyer' };
    setOrders([]);
    setBuyerOrdersAvailable(false);
    setCurrentUser(enriched);
    saveSession('buyer', enriched);
    setAppState('buyer_app');
    setActiveScreen('explore');
    showToast(`Welcome, ${user.name}! You're now signed in as a Buyer.`);
    setRules((prev) => ({
      ...prev,
      activeProfile: `${user.name.split(' ')[0]}'s Calm Home`
    }));
  };

  // ── Merchant sign-in handler ───────────────────────────────────────────
  const handleMerchantSignIn = (user) => {
    const enriched = { ...user, role: 'merchant' };
    setMerchantVendorId(enriched.vendor_id || 'VEN-BLR-001');
    setCurrentUser(enriched);
    saveSession('merchant', enriched);
    setAppState('merchant_app');
    setActiveScreen('seller_hub');
    showToast(`Welcome, ${user.name}! You're now signed in as a Merchant.`);
  };

  // ── Sign-out & return to landing ───────────────────────────────────────
  const handleSignOut = () => {
    const role = appState === 'merchant_app' ? 'merchant' : 'buyer';
    saveSession(role, null);
    // Also clear old key for backward compat
    localStorage.removeItem('cairn_google_user');
    setCurrentUser(null);
    saveAppState('landing');
    setAppState('landing');
    showToast('Signed out successfully.');
  };

  // ── Switch role: go back to landing ────────────────────────────────────
  const handleSwitchRole = () => {
    saveAppState('landing');
    setAppState('landing');
  };

  // ── In-app Google auth modal sign-in (for existing sessions) ───────────
  const handleSignIn = (user) => {
    const role = appState === 'merchant_app' ? 'merchant' : 'buyer';
    const enriched = { ...user, role };
    if (role === 'merchant') setMerchantVendorId(enriched.vendor_id || 'VEN-BLR-001');
    else {
      setOrders([]);
      setBuyerOrdersAvailable(false);
    }
    setCurrentUser(enriched);
    saveSession(role, enriched);
    showToast(`Welcome, ${user.name}! Authenticated with Google.`);
    setRules((prev) => ({
      ...prev,
      activeProfile: `${user.name.split(' ')[0]}'s Calm Home`
    }));
  };

  // ── Live location update handler ───────────────────────────────────────
  const handleUpdateLocation = (loc) => {
    setCurrentLocation(loc);
    localStorage.setItem('cairn_location', JSON.stringify(loc));
    setOrders((prev) =>
      prev.map((ord) => ({
        ...ord,
        destination: `${loc.locality}, ${currentUser ? currentUser.name.split(' ')[0] : 'Priya'}'s Residence, ${loc.city}`
      }))
    );
  };

  const updateGuardrailItem = (item = {}) => {
    setGuardrailItem((prev) => ({
      ...prev,
      name: item.name || prev.name,
      price: Number(item.price ?? prev.price),
      merchant: item.merchant || prev.merchant,
      monthlyCap: Number(item.monthlyCap ?? rules.monthlyCap ?? prev.monthlyCap),
      shopperId: item.shopperId || prev.shopperId,
      ticketRef: item.ticketRef || prev.ticketRef,
      reason: item.reason || prev.reason
    }));
  };

  // ── Seller adds new artisan product ───────────────────────────────────
  const handleAddListing = () => {
    setListingsRefreshVersion((version) => version + 1);
  };

  // ── Quick navigation with prompt to Aria (now directly on Explore) ───
  const handleAskAria = (prompt) => {
    setChatPrompt(prompt);
    setActiveScreen('explore');
  };

  useEffect(() => {
    setGuardrailItem((prev) => ({
      ...prev,
      monthlyCap: Number(rules.monthlyCap ?? prev.monthlyCap)
    }));
  }, [rules.monthlyCap]);

  // ── Quick order from Picked For You ───────────────────────────────────
  const handleQuickOrder = (product) => {
    if (product.price > rules.approvalThreshold) {
      showToast(`Checking ${product.name}. If governance requires it, you can approve before fulfillment.`);
    } else {
      showToast(`Checking governance rules for ${product.name}...`);
    }
    setChatPrompt(`Please verify rules and place order for the ${product.name} at ₹${Number(product.price).toLocaleString('en-IN')}`);
    setActiveScreen('explore');
  };

  // ── Screen-role auto-synchronization ──────────────────────────────────
  const handleNavigateToScreen = (screenId) => {
    const isSeller = ['seller_hub', 'store_health', 'seller_orders'].includes(screenId);

    // Strict Role Separation: Buyers cannot access merchant/seller screens
    if (isSeller && currentUser?.role !== 'merchant') {
      showToast('Access restricted: Merchant portal requires a Merchant account.');
      return;
    }

    // Fast-path: already in the correct app state with a user, just switch screen
    if (!isSeller && appState === 'buyer_app' && currentUser) {
      setActiveScreen(screenId);
      return;
    }
    if (isSeller && appState === 'merchant_app' && currentUser) {
      setActiveScreen(screenId);
      return;
    }

    const role = isSeller ? 'merchant' : 'buyer';
    const session = loadSession(role);

    if (!session) {
      setAppState(isSeller ? 'merchant_login' : 'buyer_login');
      return;
    }

    setCurrentUser(session);
    if (isSeller) setMerchantVendorId(session.vendor_id || 'VEN-BLR-001');
    else if (session.id !== currentUser?.id) {
      setOrders([]);
      setBuyerOrdersAvailable(false);
    }
    setAppState(isSeller ? 'merchant_app' : 'buyer_app');
    setActiveScreen(screenId);
  };

  // ── Approve an order ──────────────────────────────────────────────────
  const handleApproveOrder = async (orderId) => {
    try {
      // Backend expects order_id directly (CRN-XXXXX format)
      const result = await sendHumanApproval(orderId, 'TOKEN-EXPLICIT-AUTH', 'APPROVE', currentUser?.id || 'usr_priya');
      if (result?.status !== 'AUTHORIZED') {
        throw new Error('The shared governance service did not authorize this order.');
      }
      setOrders((prev) => prev.map((order) => (
        order.id === orderId
          ? {
            ...order,
            status: 'placed',
            stamps: {
              ...order.stamps,
              approval: {
                title: 'User Approved',
                desc: `Explicit authorization granted by ${currentUser ? currentUser.name.split(' ')[0] : 'the buyer'}`,
                status: 'placed'
              }
            }
          }
          : order
      )));
      showToast(`✓ Order #${orderId} approved! Seller fulfillment is pending.`);
      return true;
    } catch (err) {
      console.error('Unable to confirm human approval:', err);
      showToast(`Approval was not recorded: ${err.message}`);
      return false;
    }
  };

  // ── Reject / release hold on order ────────────────────────────────────
  const handleRejectOrder = async (orderId) => {
    try {
      const result = await sendHumanApproval(orderId, 'TOKEN-EXPLICIT-RELEASE', 'REJECT', currentUser?.id || 'usr_priya');
      if (result?.status !== 'RELEASED') {
        throw new Error('The shared governance service did not release this order.');
      }
    } catch (err) {
      console.error('Unable to confirm order release:', err);
      showToast(`Order was not released: ${err.message}`);
      return false;
    }
    setOrders((prev) => prev.map((order) => (
      order.id === orderId
        ? { ...order, status: 'failed', flagReason: 'Approval rejected by buyer.' }
        : order
    )));
    showToast(`Order #${orderId} has been released.`);
    return true;
  };

  // ── Raise limit from Screen 4 ──────────────────────────────────────────
  const handleRaiseLimit = async (newLimit) => {
    setRules((prev) => ({
      ...prev,
      monthlyCap: newLimit
    }));

    // Persist to backend
    try {
      await updatePolicyRules({ monthlyCap: newLimit });
    } catch (err) {
      console.debug('Policy cap backend sync:', err);
    }

    showToast(`Monthly spending cap updated to ₹${newLimit.toLocaleString('en-IN')}.`);
  };

  const pendingApprovalsCount = orders.filter((o) => o.status === 'needs_ok').length;

  // ════════════════════════════════════════════════════════════════════════
  // RENDER: Pre-app screens (landing, login)
  // ════════════════════════════════════════════════════════════════════════
  if (appState === 'landing') {
    return (
      <>
        <LandingPage
          onSelectBuyer={handleSelectBuyer}
          onSelectMerchant={handleSelectMerchant}
        />
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      </>
    );
  }

  if (appState === 'buyer_login') {
    return (
      <>
        <BuyerLoginPage
          onBack={handleBackToLanding}
          onSignIn={handleBuyerSignIn}
          onGuestContinue={handleBuyerSignIn}
        />
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      </>
    );
  }

  if (appState === 'merchant_login') {
    return (
      <>
        <MerchantLoginPage
          onBack={handleBackToLanding}
          onSignIn={handleMerchantSignIn}
        />
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      </>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  // RENDER: Main app (buyer_app | merchant_app)
  // ════════════════════════════════════════════════════════════════════════
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-cream)' }}>
      {/* Primary Header */}
      <Header
        activeScreen={activeScreen}
        setActiveScreen={handleNavigateToScreen}
        dashboardMode={dashboardMode}
        setDashboardMode={(mode) => {
          // Role guard: only merchants can switch to seller mode
          if (mode === 'seller' && currentUser?.role !== 'merchant') return;
          handleNavigateToScreen(mode === 'seller' ? 'seller_hub' : 'explore');
        }}
        currentUser={currentUser}
        currentLocation={currentLocation}
        onOpenSearch={() => setCommandPaletteOpen(true)}
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenGoogleAuth={() => setGoogleAuthOpen(true)}
        onOpenLocationModal={() => setLocationModalOpen(true)}
        onOpenAddListing={() => setAddListingModalOpen(true)}
        onSwitchRole={handleSwitchRole}
        cartCount={pendingApprovalsCount}
        pendingApprovalsCount={pendingApprovalsCount}
        notificationsSlot={currentUser?.id ? (
          <NotificationsCentre
            key={`${currentUser.role}:${currentUser.role === 'merchant' ? merchantVendorId : currentUser.id}`}
            recipientType={currentUser.role === 'merchant' ? 'vendor' : 'user'}
            recipientId={currentUser.role === 'merchant' ? merchantVendorId : currentUser.id}
            onOrderEvent={handleMarketplaceEvent}
            onNavigateToScreen={handleNavigateToScreen}
          />
        ) : null}
      />

      {/* Main Content */}
      <main style={{ flex: 1 }}>
        {/* CUSTOMER DASHBOARD VIEWS */}
        {dashboardMode === 'customer' && (
          <>
            {(activeScreen === 'explore' || activeScreen === 'chat') && (
              <Screen1_Home
                initiallyOpen={activeScreen === 'chat'}
                onAskAria={handleAskAria}
                onNavigateToScreen={handleNavigateToScreen}
                onQuickOrder={handleQuickOrder}
                onShowToast={showToast}
                currentUser={currentUser}
                currentLocation={currentLocation}
                rules={rules}
                setRules={setRules}
                orders={orders}
                onApproveOrder={handleApproveOrder}
                onRejectOrder={handleRejectOrder}
                onAddOrder={(newOrder) => setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)])}
                onBlockedItemDetected={updateGuardrailItem}
                chatPrompt={chatPrompt}
                setChatPrompt={setChatPrompt}
              />
            )}
            {activeScreen === 'needs_ok' && (
              <Screen3_NeedsOK
                orders={orders}
                onApproveOrder={handleApproveOrder}
                onRejectOrder={handleRejectOrder}
                onShowToast={showToast}
                onNavigateToScreen={handleNavigateToScreen}
                currentUser={currentUser}
                rules={rules}
              />
            )}
            {activeScreen === 'not_placed' && (
              <Screen4_NotPlaced
                onNavigateToScreen={handleNavigateToScreen}
                onRaiseLimit={handleRaiseLimit}
                onAskAriaAboutProduct={handleAskAria}
                onShowToast={showToast}
                currentUser={currentUser}
                rules={rules}
                guardrailItem={guardrailItem}
              />
            )}
            {activeScreen === 'orders' && (
              <Screen5_Orders
                orders={orders}
                onNavigateToScreen={handleNavigateToScreen}
                onShowToast={showToast}
                currentUser={currentUser}
                currentLocation={currentLocation}
                ordersAvailable={buyerOrdersAvailable}
              />
            )}
            {activeScreen === 'rules' && (
              <Screen6_Rules
                rules={rules}
                setRules={setRules}
                onShowToast={showToast}
              />
            )}
            {activeScreen === 'how_aria_works' && (
              <Screen9_HowAriaWorks
                onNavigateToScreen={handleNavigateToScreen}
                currentLocation={currentLocation}
                onUpdateLocation={setCurrentLocation}
              />
            )}
            {activeScreen === 'settings' && (
              <Screen10_Settings
                currentUser={currentUser}
                onShowToast={showToast}
              />
            )}
          </>
        )}

        {/* SELLER DASHBOARD VIEWS */}
        {dashboardMode === 'seller' && (
          <>
            {activeScreen === 'seller_hub' && (
              <Screen7_SellerHub
                listingsRefreshVersion={listingsRefreshVersion}
                onOpenAddListing={() => setAddListingModalOpen(true)}
                currentLocation={currentLocation}
                onShowToast={showToast}
                currentUser={currentUser}
                vendorId={merchantVendorId}
                onVendorChange={setMerchantVendorId}
              />
            )}
            {activeScreen === 'store_health' && (
              <Screen8_StoreHealth
                onShowToast={showToast}
              />
            )}
            {activeScreen === 'seller_orders' && (
              <SellerOrderView
                onShowToast={showToast}
                vendorId={currentUser?.vendor_id || merchantVendorId || 'VEN-BLR-001'}
              />
            )}
          </>
        )}
      </main>

      {/* Global Pinned Floating Action Button: Ask Aria (Customer mode only, hidden on explore & chat) */}
      {dashboardMode === 'customer' && activeScreen !== 'explore' && activeScreen !== 'chat' && (
        <AskAriaFab
          onOpenChat={() => {
            handleNavigateToScreen('explore');
            setChatPrompt('What can I help you with today?');
          }}
          activeScreen={activeScreen}
        />
      )}

      {/* Command Palette (⌘K) Modal */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        dashboardMode={dashboardMode}
        onSelectScreen={handleNavigateToScreen}
        onAskAriaWithPrompt={handleAskAria}
      />

      {/* Google Sign-in Identity Modal (in-app, for switching accounts) */}
      <GoogleAuthModal
        isOpen={googleAuthOpen}
        onClose={() => setGoogleAuthOpen(false)}
        currentUser={currentUser}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {/* Live Geolocation Calibration Modal */}
      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        currentLocation={currentLocation}
        onUpdateLocation={handleUpdateLocation}
        onShowToast={showToast}
      />

      {/* Merchant New Listing Verification Modal */}
      <AddListingModal
        isOpen={addListingModalOpen}
        onClose={() => setAddListingModalOpen(false)}
        onAddListing={handleAddListing}
        onShowToast={showToast}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        orders={orders}
        currentUser={currentUser}
        onShowToast={showToast}
        onNavigateToScreen={handleNavigateToScreen}
      />

      {/* Notification Toast */}
      <Toast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />

      {/* Reassurance Footer */}
      <Footer
        onNavigateToScreen={handleNavigateToScreen}
        dashboardMode={dashboardMode}
        setDashboardMode={(mode) => {
          // Role guard: only merchants can switch to seller mode
          if (mode === 'seller' && currentUser?.role !== 'merchant') return;
          handleNavigateToScreen(mode === 'seller' ? 'seller_hub' : 'explore');
        }}
      />
    </div>
  );
}
