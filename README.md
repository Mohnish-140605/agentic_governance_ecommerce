<div align="center">

# 🪨 Cairn — Governed Agentic E-Commerce Platform
Here is an attempt to be added as contributor

**An enterprise-grade agentic e-commerce system where autonomous AI shopping is strictly governed by deterministic rule engines, cryptographic receipts, and human-in-the-loop safeguards.**

[![Tests](https://img.shields.io/badge/Tests-47%2F47%20Passed-brightgreen?style=flat&logo=pytest&logoColor=white)](https://github.com/Mohnish-140605/agentic_governance_ecommerce)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Governance](https://img.shields.io/badge/Governance-Deterministic%20Interception-blueviolet?style=flat)](#-governance-pipeline)

[Screenshots](#-visual-tour) · [Architecture](#-architecture) · [Tech Stack](#-tech-stack) · [Quick Start](#-quick-start) · [Project Structure](#-project-structure) · [Tests](#-test-results)

</div>

---

## 🧭 What is Cairn?

Cairn is a research prototype demonstrating **safe, governed, agentic commerce**. A buyer speaks naturally to Aria (an AI shopping agent powered by a local LLM via Ollama). Aria proposes purchases — but *never* settles them. Every proposal flows through a deterministic governance engine that enforces spending ceilings, checks anti-surge pricing, risk-scores the transaction, and either auto-approves within safe thresholds or routes to a human-in-the-loop buffer.

The merchant side is a full Seller Studio: PDF catalog ingestion, real-time order inbox, settlement escrow, and SLA telemetry.

**Key design insight:** AI proposes → deterministic rules enforce → humans decide.

---

## 📸 Visual Tour

### Role Gateway & Authentication

| Screen | Description |
|---|---|
| **Dual-Portal Landing** ![Landing](screenshot_of_app/cairn_homepage_merchant_buyer.png) | High-level gateway separating Buyer (Aria AI) and Merchant Studio with zero session bleed. |
| **Buyer Authentication** ![Buyer Login](screenshot_of_app/cairn_buyer_login.png) | Multi-factor login: Google OAuth 2.0, WebAuthn passkey, or sandboxed demo profiles. |
| **Google OAuth Integration** ![Google Auth](screenshot_of_app/cairn_google_auth_buyer.png) | Standard GIS popup federating verified identity directly to buyer policy state. |

### Buyer — Aria Agent & Catalog Discovery

| Screen | Description |
|---|---|
| **Buyer Explore Home** ![Buyer Explore Home](screenshot_of_app/cairn_buyer_explore_home.png) | Personalized greeting, Aria natural-language prompt bar, quick intent chips, and category-filtered merchant catalog recommendations. |
| **Aria Shopping Assistant** ![Aria Assistant](screenshot_of_app/cairn_aria_assistant_chat.png) | Conversational drawer with shared governance banner, quick access to Safeguards & Caps, and real-time governed search feedback. |
| **Governed Agentic Chat** ![Governed Order Chat](screenshot_of_app/cairn_aria_governed_order_chat.png) | Displays `ARIA Q&A · OLLAMA` and `cairn-deterministic-fallback` status, search-only guardrails, and live cap/threshold footer (`₹50,000` cap · `₹1,00,000` auto-approval). |
| **Multi-Seller Catalog Comparison** ![Multi-Seller Comparison](screenshot_of_app/cairn_multi_seller_catalog_comparison.png) | Side-by-side merchant offers (`TechHub Indiranagar`, `Byte Bazaar HSR`, `ElectroMart`) with inline deterministic `Rule estimate` warnings before ordering. |

### Deterministic Safeguards & Order Settlement

| Screen | Description |
|---|---|
| **"Needs-OK" Pre-Approval Buffer** ![Pre-Approval](screenshot_of_app/cairn_buying_pre_approval.png) | Triggered when order exceeds the auto-approval threshold. 15-min tranquility hold with interactive approval slider. |
| **Rule Breach Interception** ![Rule Breach](screenshot_of_app/cairn_no_approval_screen.png) | Graceful auto-rejection: blocks execution, displays human-readable reasons, suggests within-budget alternatives. |
| **Trust Receipt + Order Execution** ![Execution](screenshot_of_app/cairn_execution.png) | Immutable 3-Stamp Trust Receipt with SHA-256 state hash and verified vendor routing. |
| **Order Sanctuary (My Orders)** ![Order Sanctuary](screenshot_of_app/cairn_buyer_order_sanctuary.png) | Deterministic Acquisition Ledger with 5-stage fulfillment tracker (`Placed → Confirmed → Preparing → Dispatched → Delivered`), Trust Ledger `#CRN-59679` (Budget/Approval/Seller stamps), and full receipt view. |

### Buyer Policy Controls

| Screen | Description |
|---|---|
| **Buyer Settings** ![Settings](screenshot_of_app/cairn_buyer_setting.png) | Delivery addresses, notifications, session preferences. |
| **Spending Rules & Guardrails** ![Spending Rules](screenshot_of_app/cairn_buyer_spending_rules.png) | Configure single-order approval thresholds (`₹25,000` Conservative / `₹1,00,000` Balanced / `₹1,50,000` Relaxed), Guardrail 03 (15-minute Hold & Review Tranquility Window), and Guardrail 04 (budget-breach alternative handling). |

### Merchant Studio

| Screen | Description |
|---|---|
| **Merchant Authentication** ![Merchant Login](screenshot_of_app/cairn_merchant_login.png) | Vendor access gate with persistent vendor identity binding. |
| **Store Overview & KPIs** ![Store Overview](screenshot_of_app/cairn_merchant_store_overview.png) | Personalized Merchant Studio (`VEN-BLR-001`) with live store data, Order Value (`₹47,490`), Orders (`5`), Active Listings (`254`), and Average Order (`₹9,498`). |
| **Store Order Activity** ![Store Order Activity](screenshot_of_app/cairn_merchant_order_activity.png) | Vendor Order Inbox with store selector (`TechHub Indiranagar`), status filter pills (`All activity`, `Needs action`, `Accepted / preparing`, `Shipped / delivered`), and fulfillment tracking. |
| **Products & Inventory** ![Products and Inventory](screenshot_of_app/cairn_merchant_products_inventory.png) | Merchant catalog summary alongside searchable 254-listing inventory with inline unit stock and price editing. |
| **Merchant Intelligence** ![Merchant Intelligence](screenshot_of_app/cairn_merchant_intelligence.png) | Automated Listing Quality checks and Sales & Inventory restock / top-seller insights derived from live listings and orders. |
| **Store Performance & Revenue** ![Store Performance](screenshot_of_app/cairn_merchant_store_performance.png) | 30-day Order Analytics chart paired with Revenue Dashboard (Estimated Net Value, Pending, 2.5% Estimated Fee, Assigned Orders, and Recent Order Activity). |
| **Buyer Orders & Escrow (Actionable)** ![Buyer Orders Action](screenshot_of_app/cairn_merchant_buyer_orders_action.png) | Merchant Order Records with granular status tabs (`Awaiting vendor`, `Acknowledged`, `Accepted`, `Preparing`, `Dispatched`, `Delivered`, `Declined`, `Cancelled`) and 1-click `Mark dispatched`. |
| **Dispatch Confirmation** ![Buyer Orders Dispatched](screenshot_of_app/cairn_merchant_buyer_orders_dispatched.png) | Real-time order status transition to `Dispatched` with confirmation toast and synced buyer-side tracking. |
| **Store Health & Audit** ![Store Health & Audit](screenshot_of_app/cairn_merchant_store_health_audit.png) | Governance Evaluation Summary (`3,216` evaluations, `3,149` auto-executed, `67` blocked, `1.5` avg risk score) and full `SHA-256` audit records. |
| **Governance & SLA Telemetry** ![Governance & SLA](screenshot_of_app/cairn_merchant_governance_sla.png) | Platform-wide Proposal Decisions paired with live Backend Telemetry Service-Level Objectives (`0.43 ms` Governance p95, `6.21 s` LLM p95, `100%` Structured validity, `100%` Governance enforced, `100%` Audit completeness). |

---

## 🏛️ Architecture

```
  User Intent: "Find me an ergonomic oak chair"
       │
       ▼
┌─────────────────────────────────────────────┐
│         ARIA BUYER AGENT                    │
│  LangGraph stateful pipeline + Ollama LLM   │
│  • Parses semantic intent & attributes      │
│  • Quarantined from settlement APIs         │
│  • Deterministic fallback when offline      │
└───────────────────────┬─────────────────────┘
                        │ ActionProposal
                        ▼
┌─────────────────────────────────────────────┐
│      DETERMINISTIC GOVERNANCE ENGINE        │
│  • Monthly spending ceiling check (<15ms)   │
│  • Single-order threshold verification      │
│  • Anti-arbitrage price-surge (>15%)        │
│  • 0–100 composite risk scoring             │
└──────────────┬──────────────────┬───────────┘
               │                  │
  [Within rules]           [Rule breach / over threshold]
               │                  │
               ▼                  ▼
┌─────────────────────┐  ┌─────────────────────────┐
│  ORDER EXECUTION    │  │    SAFE HOLD BUFFER      │
│  3-Stamp Trust      │  │  "Needs-OK" state        │
│  Receipt + SHA-256  │  │  Budget alternatives     │
│  15-min hold timer  │  │  1-click limit adjust    │
└──────────┬──────────┘  └─────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────┐
│   MARKETPLACE ALLOCATION & FULFILLMENT      │
│  • Haversine distance-ranked vendor match   │
│  • Atomic stock decrement & reservation     │
│  • Scoped SSE dispatch to merchant inbox    │
│  • Carrier & tracking reference linking     │
└─────────────────────────────────────────────┘
```

### Governance Interception Details

1. **Quarantined LLM**: Ollama (local `llama3.2:1b` / `qwen2.5`) handles *only* semantic parsing and explanation. It has **zero access** to payment credentials, database settlement methods, or financial APIs.
2. **Deterministic Engine** (`backend/governance/engine.py`): All spending caps, vendor authorization, and surge detection run in pure Python with no probabilistic paths. Evaluation: **<15ms P95**.
3. **3-Stamp Trust Receipt** (`backend/marketplace/receipts.py`):
   - 🟢 **Budget Stamp** — monthly allowance verified
   - 🟢 **Approval Stamp** — single-item threshold verified
   - 🟢 **Merchant Stamp** — vendor is authenticated OEM/artisan partner
   - 🔒 **SHA-256 Digest** — tamper-evident hash across order attributes
4. **15-Minute Tranquility Window**: Eliminates impulse-buying dark patterns. Live visual countdown; 1-click cancels with zero penalty.

---

## 💻 Tech Stack

### Frontend
| Layer | Technology |
|---|---|
| Framework | React 19.3.1 + React DOM |
| Build / HMR | Vite 8.3.4 |
| Styling | Pure CSS custom properties — calm computing palette (`#FBF7F0` cream, `#1F4D3A` forest green) |
| Icons | Lucide React 1.61 |
| Real-time | Scoped SSE with 30s polling fallback |
| Animations | canvas-confetti |
| Lint | Oxlint 1.88 (Rust-based, zero-config) |

### Backend
| Layer | Technology |
|---|---|
| API Server | FastAPI + Uvicorn ASGI (`SecurityHeadersMiddleware`, `slowapi` rate limiting, structured JSON logging) |
| Agent Orchestration | LangGraph stateful multi-agent pipeline (`MultiAgentCommerceWorkflow`) |
| Local LLM | Ollama (`llama3.2:1b`) with 100% deterministic fallback (`cairn-deterministic-fallback`) |
| Persistence | SQLite + WAL mode (`orders`, `audit_ledger`, `user_policies`, `vendor_products`, `sla_telemetry`) |
| Catalog Ingestion | PDF & CSV parser → structured merchant listings with governance validation |
| SLA Telemetry | SQLite-backed P95 latency monitor, persists across restarts |

---

## 🗂️ Project Structure

```
agentic_governance_ecommerce/
│
├── backend/                        # FastAPI Governance Backend
│   ├── agents/                     # LangGraph Multi-Agent Architecture
│   │   ├── buyer_agent.py          # Aria — intent parsing, catalog search, proposal building
│   │   ├── merchant_agent.py       # Stock & surge verification agent
│   │   ├── llm_client.py           # Bounded Ollama client + deterministic fallback
│   │   └── workflow.py             # LangGraph stateful execution pipeline
│   │
│   ├── governance/                 # Deterministic Pre-Execution Engine
│   │   ├── engine.py               # Master governance evaluator (<15ms)
│   │   ├── policies.py             # PolicyRule engine — caps & thresholds
│   │   ├── risk_scorer.py          # 0–100 composite risk calculation
│   │   ├── conflict_detector.py    # Budget divergence & price-surge detector (>15%)
│   │   ├── authorization.py        # Least-privilege RBAC matrix
│   │   └── explainability.py       # Human-readable transparent explanations
│   │
│   ├── marketplace/                # Allocation & Fulfillment Engine
│   │   ├── allocation.py           # Haversine distance-ranked vendor matching
│   │   ├── service.py              # Order lifecycle — accept, prepare, dispatch
│   │   ├── store.py                # Vendor & catalog store state
│   │   ├── receipts.py             # HMAC-SHA256 Trust Receipt signing & verification
│   │   ├── payments.py             # Deterministic sandbox payment adapter
│   │   ├── notifications.py        # SSE outbox dispatcher
│   │   └── geo.py                  # Geolocation & service-radius helpers
│   │
│   ├── models/
│   │   ├── database.py             # SQLite manager + cryptographic audit ledger
│   │   └── schemas.py              # Pydantic schemas — Proposals, SLA, Receipts
│   │
│   ├── services/
│   │   ├── generate_demo_catalog.py# Demo catalog CSV/PDF generator
│   │   ├── pdf_catalog_parser.py   # PDF → structured merchant listings
│   │   └── product_fetcher.py      # Real-time catalog fetcher with merchant priority
│   │
│   ├── sla/
│   │   └── telemetry.py            # SQLite-backed P95 SLA monitor (persists across restarts)
│   │
│   ├── tests/                      # 47-test automated suite
│   │   ├── test_api.py             # FastAPI integration tests + E2E allocation flow
│   │   ├── test_governance.py      # Deterministic rule & scenario unit tests
│   │   ├── test_marketplace.py     # Vendor allocation, notifications & lifecycle tests
│   │   └── test_llm_client.py      # Ollama client & offline fallback tests
│   │
│   ├── database/
│   │   └── cairn.db                # SQLite database (WAL mode)
│   │
│   ├── main.py                     # FastAPI entry point + all API routes
│   ├── config.py                   # Environment configuration & SLA thresholds
│   └── requirements.txt            # Python dependencies
│
├── src/                            # React 19 Frontend
│   ├── components/                 # Shared UI components
│   │   ├── merchant/               # Merchant-specific components
│   │   │   ├── PDFCatalogUploader.jsx   # Vendor-aware PDF catalog upload
│   │   │   ├── KPICards.jsx             # Dashboard KPI tiles
│   │   │   ├── SLAOverview.jsx          # Live SLA telemetry display
│   │   │   ├── VendorOrderInbox.jsx     # Real-time order inbox (SSE)
│   │   │   ├── SalesAnalytics.jsx       # 30-day order & revenue analytics
│   │   │   ├── RevenueDashboard.jsx     # Net value, pending & fee breakdown
│   │   │   ├── MerchantIntelligence.jsx # Listing quality & restock insights
│   │   │   ├── TransactionsTable.jsx    # Escrow settlement ledger
│   │   │   ├── InventoryManager.jsx     # Searchable inline stock & price manager
│   │   │   ├── TopProducts.jsx          # Top-performing catalog listings
│   │   │   ├── MerchantHeader.jsx       # Merchant studio top navigation
│   │   │   ├── MerchantSidebar.jsx      # Merchant navigation rail
│   │   │   └── GovernanceOverview.jsx   # Governance compliance panel
│   │   ├── ui/                     # Primitive UI components (Button, Card, Badge, ProductCard…)
│   │   ├── TrustReceipt.jsx        # 3-Stamp tamper-evident receipt
│   │   ├── NotificationsCentre.jsx # Scoped buyer/merchant notification inbox
│   │   ├── VendorOffersPanel.jsx   # Multi-seller offer comparisons & rule estimates
│   │   ├── SellerOrderView.jsx     # Merchant Buyer Orders & Escrow view
│   │   ├── GoogleAuthModal.jsx     # Google Identity Services modal
│   │   ├── GoogleSignInButton.jsx  # Google OAuth trigger button
│   │   ├── FaceAuthModal.jsx       # WebAuthn / passkey modal
│   │   ├── AddListingModal.jsx     # Artisan listing creation modal
│   │   ├── ProductDetailModal.jsx  # Product specs & seller offer modal
│   │   ├── CommandPalette.jsx      # ⌘K quick search & navigation palette
│   │   ├── CartDrawer.jsx          # Shopping cart side-drawer
│   │   ├── LocationModal.jsx       # Geolocation service-radius picker
│   │   ├── VoiceModal.jsx          # Voice query input modal
│   │   ├── AskAriaFab.jsx          # Floating Aria assistant trigger
│   │   ├── Header.jsx              # Buyer navigation header
│   │   ├── Footer.jsx              # Portal footer
│   │   ├── Toast.jsx               # Notification toast system
│   │   └── ErrorBoundary.jsx       # React error boundary
│   │
│   ├── screens/                    # Application screens
│   │   ├── Screen1_Home.jsx        # Buyer Explore — catalog + Aria chat
│   │   ├── Screen2_Chat.jsx        # Dedicated Aria governance chat
│   │   ├── Screen2_Chat_Copilot.jsx# Aria copilot chat interface
│   │   ├── Screen3_NeedsOK.jsx     # "Needs-OK" human-approval buffer
│   │   ├── Screen4_NotPlaced.jsx   # Rule-breach rejection screen
│   │   ├── Screen5_Orders.jsx      # Order Sanctuary — tracking & trust ledger
│   │   ├── Screen6_Rules.jsx       # Spending safeguards control center
│   │   ├── Screen7_SellerHub.jsx   # Merchant Studio (Inventory, Intelligence, Orders, SLA)
│   │   ├── Screen8_StoreHealth.jsx # Store Health & SHA-256 audit ledger
│   │   ├── Screen9_HowAriaWorks.jsx# Transparency explainer
│   │   ├── Screen9_Tutorial.jsx    # Interactive walkthrough
│   │   ├── Screen10_Settings.jsx   # Buyer preferences & delivery settings
│   │   └── MerchantPlaceholderScreen.jsx # Merchant checkpoint view
│   │
│   ├── pages/                      # Top-level portal pages
│   │   ├── LandingPage.jsx         # Dual-portal role gateway
│   │   ├── BuyerLoginPage.jsx      # Buyer auth page
│   │   └── MerchantLoginPage.jsx   # Merchant auth page
│   │
│   ├── portals/
│   │   └── CustomerPortal.jsx      # Buyer portal screen router
│   │
│   ├── services/
│   │   └── api.js                  # Frontend API client (locality-aware, with offline fallback)
│   │
│   ├── data/
│   │   ├── mockData.js             # Seed catalog data for offline mode
│   │   └── navigation.js           # Screen navigation config
│   │
│   ├── App.jsx                     # Root state manager & screen dispatcher
│   └── index.css                   # Design tokens & CSS custom properties
│
├── docs/                           # Project documentation
│   ├── Cairn_Present_Project_Documentation.pdf   # 14-page present-style academic report
│   ├── Cairn_Project_Documentation_and_Jury_Defense.pdf  # Jury defense guide
│   ├── Cairn_Project_Report.tex    # Full LaTeX academic report source
│   ├── build_present_report.py     # ReportLab PDF generator script
│   ├── build_jury_guide.py         # Jury guide PDF generator script
│   └── PROJECT_PROGRESS.md         # Detailed engineering audit log
│
├── screenshot_of_app/              # Live application screenshots (see Visual Tour above)
│
├── public/
│   ├── demo_merchant_catalog.csv   # Demo catalog CSV dataset
│   ├── demo_merchant_catalog.pdf   # Demo catalog PDF for bulk ingestion
│   ├── sample_merchant_catalog.csv # Sample CSV catalog
│   └── sample_merchant_catalog.pdf # Sample PDF catalog for upload testing
│
├── index.html                      # Vite HTML entry point
├── vite.config.js                  # Vite build configuration
├── package.json                    # NPM scripts & frontend dependencies
├── .env.example                    # Environment variable template
├── .gitignore                      # Git ignore rules
└── LICENSE                         # MIT License
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **Python** 3.10+
- **Ollama** *(optional — app falls back gracefully)*: [ollama.com](https://ollama.com/)

### 1. Clone & Install

```bash
git clone https://github.com/Mohnish-140605/agentic_governance_ecommerce.git
cd agentic_governance_ecommerce

# Frontend dependencies
npm install

# Python virtual environment
python -m venv .venv

# Activate (Windows PowerShell)
.\.venv\Scripts\Activate.ps1
# Activate (Linux / macOS)
# source .venv/bin/activate

pip install -r backend/requirements.txt
```

### 2. (Optional) Pull Local LLM

```bash
ollama pull llama3.2:1b
ollama serve
```

> If Ollama is not running, Cairn automatically engages its **deterministic fallback parser** — no crash, no API key needed.

### 3. Run the System

Open **two** terminals side-by-side:

**Terminal 1 — Backend (port 8000)**
```bash
npm run backend
```
- Health check: `http://127.0.0.1:8000/api/health`
- Swagger docs: `http://127.0.0.1:8000/docs`

**Terminal 2 — Frontend (port 5173)**
```bash
npm run dev
```
Open `http://localhost:5173`

### 4. First Run: Seed the Catalog

Products are not pre-seeded. To get the buyer catalog populated:

1. Click **"Merchant Studio"** → log in with the Demo Merchant account
2. Open the **PDF Catalog Uploader** tab
3. Click **"Load Sample PDF"** → **"Publish to Marketplace"**
4. Switch to Buyer → Aria will now find real in-stock products

---

## 🧪 Test Results

```bash
python -m pytest backend/tests -q
```

```
...............................................                          [100%]
47 passed, 1 warning in 39.24s
```

| Module | Tests | Coverage Focus |
|---|---|---|
| `test_api.py` | 20 | API endpoints, catalog upload, governed order allocation, E2E PDF→VEN→buyer flow |
| `test_governance.py` | 7 | Spending caps, risk scoring, anti-surge, audit hashing |
| `test_marketplace.py` | 15 | Vendor discovery, stock reservation, order lifecycle, notifications |
| `test_llm_client.py` | 5 | Ollama parsing, offline fallback determinism |
| **Total** | **47** | **100% passed** |

### Production Build

```bash
npm run build
```

```
✓ 1,986 modules transformed.
dist/index.html                   1.18 kB │ gzip:   0.62 kB
dist/assets/index-usqXle9u.css   33.96 kB │ gzip:   7.76 kB
dist/assets/index-D2I0PDr9.js   652.46 kB │ gzip: 167.76 kB
✓ built in 784ms
```

---

## 📊 SLA Benchmarks

Measured from live store-health telemetry (`/api/sla/metrics`), persisted across restarts via SQLite:

| Metric | Target | Observed | Status |
|---|---|---|---|
| Governance Pre-Execution Latency | ≤ 500 ms | **0.43 ms P95** | ✅ Well within SLA |
| Local LLM Intent Response | ≤ 5.0 s | **6.21 s P95** *(fallback: instant)* | ⚠️ Hardware-dependent |
| Structured Validity | ≥ 95% | **100%** | ✅ Zero corruption |
| Governance Enforced | 100% | **100%** | ✅ Every order checked |
| Cryptographic Audit Completeness | 100% | **100%** | ✅ Every order hashed |
| Anti-Surge Catch Rate (>15%) | 100% | **100%** | ✅ Deterministic |

> **Note:** SLA metrics populate when the governance engine, LLM, or catalog upload endpoints are actively called. The dashboard shows `--` on first start until real transactions occur — this is by design. Metrics persist to SQLite and reload on restart.

---

## 🔍 Engineering Honesty Declaration

For academic transparency:

### Fully Implemented & Verified ✅
- Deterministic rule interception before every AI-proposed purchase
- Dual-persona UI with strict session isolation (buyer / merchant)
- 47 automated tests across all layers
- LangGraph multi-agent pipeline with Ollama + deterministic fallback
- PDF catalog ingestion with vendor-aware routing (explicit `vendor_id` overrides embedded `merchant_id`)
- Governed buyer orders connected to `allocate_order` → reserved stock → vendor inbox
- Cryptographic SHA-256 Trust Receipts + HMAC signing
- 15-minute tranquility window with live countdown
- SSE real-time dispatch notifications
- Persistent SLA telemetry (SQLite-backed, survives restarts)

### Prototype Scope ⚠️
- **Auth**: Google GIS + passkeys on client. Production requires server-side JWT verification on all mutations.
- **Payment**: Sandbox adapter only (`backend/marketplace/payments.py`). Real UPI/card webhooks not wired.
- **Database**: SQLite + WAL. Production migration to PostgreSQL required.
- **Governance coverage**: Direct allocation routes reserve stock directly; full production would route all mutations through the unified governance pipeline.

---

## 🛡️ Design Principles

| Principle | Implementation |
|---|---|
| **Human Agency Above AI** | AI proposes; deterministic code enforces; humans approve |
| **Deterministic Over Probabilistic** | Zero LLM paths in financial settlement |
| **Calm Computing** | Parchment `#FBF7F0`, forest green `#1F4D3A`, zero dark patterns |
| **Transparent Provenance** | Direct OEM verification + SHA-256 receipts |
| **Graceful Degradation** | Full deterministic fallback when Ollama is offline |

---

## 👥 Authors & Affiliation

Developed as **Major Project (CS4951)** — Bachelor of Science (Honours), School of Computer Science and Engineering, **RV University, Bengaluru**:

| Name | Roll Number |
|---|---|
| Mohnish G Naidu | 1RVU23BSC084 |
| Hampana SS | 1RVU23BSC050 |
| Shamitha Reddy N | 1RVU23BSC131 |
| Kotta Sivaganesh | 1RVU23BSC069 |

*Guide:* **Prof. Anoop A**, Assistant Professor, School of Computer Science and Engineering, RV University.

---

## 📄 License

This project is open-source under the [MIT License](LICENSE).
