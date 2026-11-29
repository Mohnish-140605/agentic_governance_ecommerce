import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  ArrowRight,
  Sparkles,
  SlidersHorizontal,
  Truck,
  Lock,
  X,
  Plus,
  ShieldAlert,
  FileCheck,
  AlertTriangle,
  ArrowUpRight,
  ShoppingBag,
  Layers,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Button } from '../components/ui';
import TrustReceipt from '../components/TrustReceipt';
import AriaCopilotLogo from '../components/AriaCopilotLogo';
import VoiceModal from '../components/VoiceModal';
import ProductDetailModal from '../components/ProductDetailModal';
import { formatFirstName } from '../data/navigation';
import { fetchListings, sendAgentChat, askAriaQuestion, searchOnlineProducts } from '../services/api';

let homeMsgCounter = 600;

// ── Complete Master Catalog (Integrated from mock data + governed items) ─────
const MASTER_CATALOG = [
  {
    id: 'prod-framework',
    name: 'Framework Laptop 13',
    category: 'Hardware',
    price: 94990,
    specs: 'Intel Core Ultra Edition · 16GB RAM · Modular Swappable IO',
    acoustics: 'Ultra-quiet dual heatpipe fan (21 dB)',
    partner: 'Framework Computer Inc.',
    verified: true,
    rating: '4.9 ★',
    batch: 'Batch #FW-139',
    delivery: 'Thu, 24 Oct',
    image: '/assets/framework_laptop.jpg',
    keywords: ['laptop', 'framework', 'study', 'work', 'hardware', 'quiet', 'modular'],
    rationale: 'Whisper-quiet typing profile, swappable USB-C modules, and fully repairable chassis.'
  },
  {
    id: 'prod-dell-xps',
    name: 'Dell XPS 13 Plus',
    category: 'Hardware',
    price: 120000,
    specs: 'Intel Core i7 · 16GB LPDDR5 · 4K Touch OLED · CNC Machined Aluminum',
    acoustics: 'Zero-lattice capacitive keyboard & whisper thermal vents',
    partner: 'Dell Direct Official Flagship',
    verified: true,
    rating: '4.8 ★',
    batch: 'Batch #XPS-992',
    delivery: 'Thu, 24 Oct',
    image: '/assets/dell_xps.jpg',
    keywords: ['dell', 'xps', '13', 'laptop', '1.2l', '120000', 'quiet', 'premium'],
    rationale: 'Pure white glass unibody with seamless touch bar and aerospace thermal dissipation.'
  },
  {
    id: 'prod-zenbook-14',
    name: 'ASUS ZenBook 14 OLED (Whisper-Quiet)',
    category: 'Hardware',
    price: 58990,
    specs: 'AMD Ryzen 5 · 16GB LPDDR5 · 2.8K 90Hz OLED · 512GB NVMe SSD',
    acoustics: 'Whisper-quiet fan profile (< 22 dB under study load)',
    partner: 'Certified Zero-Noise Labs',
    verified: true,
    rating: '4.9 ★',
    batch: 'Batch #ZB-402',
    delivery: 'Tomorrow, 4:00 PM',
    image: '/assets/zenbook.jpg',
    keywords: ['laptop', 'asus', 'zenbook', 'quiet', 'study', '60000', '60k', 'oled'],
    rationale: 'Vibrant OLED panel for long study sessions, acoustic-damping fan curves, and full day battery.'
  },
  {
    id: 'prod-lenovo-yoga',
    name: 'Lenovo Yoga Slim 6',
    category: 'Hardware',
    price: 48990,
    specs: 'Intel Core i5 Evo · 16GB RAM · 2.8K Luminescent OLED · 120Hz',
    acoustics: 'Intelligent cooling fan profile tuned for silent library use',
    partner: 'Lenovo Ultra Series Authorized',
    verified: true,
    rating: '4.9 ★',
    batch: 'Batch #LN-601',
    delivery: 'Tomorrow, 2:00 PM',
    image: '/assets/lenovo_yoga.jpg',
    keywords: ['laptop', 'lenovo', 'yoga', 'slim', 'study', 'quiet', '50000', '50k'],
    rationale: 'Military-grade aluminum unibody with whispering fan curves and ₹1,010 buffer below budget.'
  },
  {
    id: 'prod-acer-swift',
    name: 'Acer Swift Go 14',
    category: 'Hardware',
    price: 45990,
    specs: 'Intel Core i5 13th Gen · 16GB RAM · 1.25 kg Featherlight · Dual Fans',
    acoustics: 'TwinAir cooling with silent eco-mode profile',
    partner: 'Acer Atelier Flagship',
    verified: true,
    rating: '4.8 ★',
    batch: 'Batch #AC-414',
    delivery: 'Tomorrow, 6:00 PM',
    image: '/assets/acer_swift.jpg',
    keywords: ['laptop', 'acer', 'swift', 'featherlight', 'study', 'portable'],
    rationale: 'Exceptional all-day battery life, lightweight chassis for commuting, and dual silent fans.'
  },
  {
    id: 'prod-acer-aspire-lite',
    name: 'Acer Aspire Lite 14 (Silent Study Edition)',
    category: 'Hardware',
    price: 19990,
    specs: 'Intel Celeron N4500 · 8GB LPDDR4X · 256GB NVMe SSD · 14" FHD Anti-Glare',
    acoustics: 'Fanless acoustic design (< 18 dB silent operation)',
    partner: 'Acer Official Store',
    verified: true,
    rating: '4.7 ★',
    batch: 'Batch #AC-199',
    delivery: '⚡ Tomorrow, 11:00 AM',
    image: '/assets/acer_swift.jpg',
    keywords: ['laptop', '20000', '20k', 'budget', 'acer', 'aspire', 'study', 'quiet', 'under 20k'],
    rationale: 'Comfortably within ₹20,000 budget cap with fanless quiet acoustics and all-day study battery.'
  },
  {
    id: 'prod-ideapad-slim3',
    name: 'Lenovo IdeaPad Slim 3 (Silent Profile)',
    category: 'Hardware',
    price: 28990,
    specs: '15.6" FHD Anti-glare · AMD Athlon Silver · 8GB DDR4 · 512GB NVMe SSD',
    acoustics: 'Thermal acoustic optimization for silent study environments',
    partner: 'Certified Zero-Noise Labs',
    verified: true,
    rating: '4.7 ★',
    batch: 'Batch #LP-302',
    delivery: 'Tomorrow, 4:00 PM',
    image: '/assets/framework_laptop.jpg',
    keywords: ['laptop', '30000', '30k', 'budget', 'ideapad', 'lenovo', 'quiet'],
    rationale: 'Comfortably under ₹30,000 budget cap with silent fan profile and anti-glare display.'
  },
  {
    id: 'prod-alienware-m16',
    name: 'Alienware m16 Performance Laptop',
    category: 'Hardware',
    price: 75000,
    specs: 'Intel Core i7 · RTX 4060 GPU · 32GB RAM · 1TB NVMe · 240Hz QHD+',
    acoustics: 'Quad-fan Cryo-tech high-airflow cooling',
    partner: 'Alienware Direct Partner',
    verified: true,
    rating: '4.9 ★',
    batch: 'Rule #02 Violation',
    delivery: 'Delivery Blocked Pre-emptively',
    image: '/assets/dell_xps.jpg',
    keywords: ['gaming', 'alienware', 'laptop', '75000', '75k', 'gpu'],
    rationale: 'High-draw performance hardware. Triggers deterministic pre-execution spending cap block.'
  },
  {
    id: 'prod-kinto',
    name: 'Kinto Slow Coffee Brewer',
    category: 'Home & Kitchen',
    price: 3450,
    specs: 'Heat-resistant glass carafe (600ml) · Permanent stainless mesh filter',
    acoustics: 'Analog silent pour-over',
    partner: 'Kinto Japan Official Curations',
    verified: true,
    rating: '5.0 ★',
    batch: 'Batch #KT-208',
    delivery: 'Tomorrow Morning',
    image: '/assets/kinto_coffee.jpg',
    keywords: ['coffee', 'kinto', 'brewer', 'pour-over', 'pantry', 'carafe'],
    rationale: 'Eliminates paper filter waste and matches your weekend pour-over routine.'
  },
  {
    id: 'prod-blue-tokai',
    name: 'Blue Tokai Whole Bean Arabica (2x 250g)',
    category: 'Pantry',
    price: 1120,
    specs: '100% Arabica Specialty Grade · Dark Roast Vienna · Nitrogen Sealed',
    acoustics: 'Freshly roasted whole beans',
    partner: 'Blue Tokai Coffee Roasters',
    verified: true,
    rating: '4.9 ★',
    batch: 'Batch #BT-889',
    delivery: '⚡ 15 mins • Today 11:30 AM',
    image: '/assets/kinto_coffee.jpg',
    keywords: ['coffee', 'beans', 'roasted', 'arabica', 'restock', 'pantry'],
    rationale: 'Direct trade specialty roast within routine monthly living pantry allowance.'
  },
  {
    id: 'prod-tekla',
    name: 'Tekla Percale Bedding',
    category: 'Living',
    price: 11200,
    specs: '100% GOTS certified organic cotton · Queen set · Sage Stripe',
    acoustics: 'Crisp percale weave with stonewashed matte finish',
    partner: 'Tekla Copenhagen Authorized',
    verified: true,
    rating: '4.9 ★',
    batch: 'Batch #TK-551',
    delivery: 'Wed, 23 Oct',
    image: '/assets/tekla_bedding.jpg',
    keywords: ['linen', 'sheets', 'bedding', 'tekla', 'guest', 'room', 'organic'],
    rationale: 'Breathable organic percale weave suitable for warm Indian weather and guest room comfort.'
  },
  {
    id: 'prod-hasami-mug',
    name: 'Minimal Japanese Ceramic Mug (Chalk White)',
    category: 'Living',
    price: 1800,
    specs: 'Natural porcelain-clay blend · 350ml · Microwave & Dishwasher safe',
    acoustics: 'Stackable minimalist stoneware',
    partner: 'Studio Hasami Crafts',
    verified: true,
    rating: '4.8 ★',
    batch: 'Batch #HS-104',
    delivery: '⚡ 15 mins • Local Hub',
    image: '/assets/hero_shopper.jpg',
    keywords: ['mug', 'ceramic', 'chalk', 'white', 'tableware'],
    rationale: 'Artisan handcrafted ceramic mug with modular stackable silhouette.'
  },
  {
    id: 'prod-walnut-shelf',
    name: 'Solid Walnut Monitor Shelf (Dual Deck)',
    category: 'Workspace',
    price: 14500,
    specs: 'American Black Walnut · Powder-coated aluminum legs · Cork padding',
    acoustics: 'Vibration-damping desk riser',
    partner: 'Grovemade Artisan Studio',
    verified: true,
    rating: '5.0 ★',
    batch: 'Batch #GM-820',
    delivery: 'Fri, 25 Oct',
    image: '/assets/hero_shopper.jpg',
    keywords: ['shelf', 'monitor', 'desk', 'walnut', 'wood'],
    rationale: 'Ergonomic dual-display riser supporting clean cable routing and posture alignment.'
  }
];

export default function Screen1_Home({
  initiallyOpen = false,
  onAskAria: _onAskAria,
  onNavigateToScreen,
  onQuickOrder: _onQuickOrder,
  onShowToast,
  currentUser,
  currentLocation,
  rules,
  setRules: _setRules,
  orders: _orders = [],
  onApproveOrder,
  onRejectOrder,
  onAddOrder,
  onBlockedItemDetected,
  chatPrompt = '',
  setChatPrompt
}) {
  const [promptInput, setPromptInput] = useState('');
  const [merchantProducts, setMerchantProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('relevance');
  const userName = formatFirstName(currentUser?.name, 'Mohnish');

  useEffect(() => {
    let active = true;
    fetchListings().then((listings) => {
      if (!active || !Array.isArray(listings)) return;
      setMerchantProducts(listings
        .filter((listing) => Number(listing.stock) > 0 && !/inactive|blocked/i.test(listing.status || ''))
        .map((listing) => {
          const name = String(listing.name || 'Merchant product');
          const specs = String(listing.specs || '');
          const category = String(listing.category || 'Living');
          return {
            ...listing,
            name,
            category,
            price: Number(listing.price) || 0,
            stock: Number(listing.stock) || 0,
            specs: specs || `${category} · Verified merchant listing`,
            acoustics: 'Verified merchant catalog listing',
            partner: listing.merchant || 'Verified Merchant',
            verified: true,
            rating: 'Verified',
            batch: 'MERCHANT CATALOG',
            delivery: 'Merchant fulfillment',
            image: listing.image || null,
            keywords: `${name} ${category} ${specs}`.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),
            rationale: 'Recommended from an in-stock product in the merchant-uploaded catalog.'
          };
        }));
    }).catch((error) => {
      console.error('[Buyer recommendations] Failed to load merchant catalog:', error);
    });
    return () => { active = false; };
  }, []);

  // Voice Search & Amazon Department Browse State
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);

  // ── Integrated Aria Activity & Conversation State ───────────────────────────
  const [chatOpen, setChatOpen] = useState(initiallyOpen);
  const [messages, setMessages] = useState([]);

  // ── 5-Stage Agent Execution Pipeline State ──────────────────────────────────
  const [agentExecuting, setAgentExecuting] = useState(false);
  const [agentStep, setAgentStep] = useState(0); // 0 to 4
  const [agentActionData, setAgentActionData] = useState(null);
  const [showComparisonMatrix, setShowComparisonMatrix] = useState(false);

  const chatSectionRef = useRef(null);
  const monthlyCap = rules?.monthlyCap || 50000;
  const approvalThreshold = rules?.approvalThreshold || 100000;

  const followUpChips = [
    "Compare acoustics & thermal ratings",
    "Show verified merchant credentials",
    "Check remaining monthly allowance"
  ];

  // ── 5-Stage Agent Workflow Execution Engine ─────────────────────────────────
  const runAgentWorkflow = React.useCallback((queryText, directOrderTarget = null) => {
    if (!queryText || !queryText.trim()) return;

    setChatOpen(true);
    setAgentExecuting(true);
    setAgentStep(0);
    setShowComparisonMatrix(false);

    const lower = queryText.toLowerCase();

    // 1. STAGE 1: UNDERSTAND USER REQUEST (Intent, Target constraints, Preferences)
    const trimmedLower = lower.trim();
    const isQuestionQuery =
      trimmedLower.endsWith('?') ||
      /^(why|what|how|when|where|who|which|compare|explain|show|check|tell|is\s|are\s|can\s|could\s|should\s|would\s|do\s|does\s)/i.test(trimmedLower);

    const isExplicitBuy = !!directOrderTarget || (
      !isQuestionQuery && (
        /\b(?:order|buy|restock|purchase)\b/i.test(trimmedLower)
      )
    );

    // Extract numeric budget cap if stated in query
    let parsedBudget = null;
    const matchUnderK = lower.match(/(?:under|below|budget(?:\s*of|\s*is|\s*under)?)\s*₹?\s*(\d+(?:\.\d+)?)\s*k\b/i);
    const matchUnderL = lower.match(/(?:under|below|budget(?:\s*of|\s*is|\s*under)?)\s*₹?\s*(\d+(?:\.\d+)?)\s*l(?:akh)?\b/i);
    const matchUnderDigits = lower.match(/(?:under|below|budget(?:\s*of|\s*is|\s*under)?)\s*₹?\s*(\d[\d,]*)/i);
    const matchStandaloneK = lower.match(/(\d+(?:\.\d+)?)\s*k\b/i);
    const matchStandaloneL = lower.match(/(\d+(?:\.\d+)?)\s*l(?:akh)?\b/i);
    const matchStandaloneRupees = lower.match(/₹\s*(\d[\d,]*)/i);

    if (matchUnderK) {
      parsedBudget = Math.round(parseFloat(matchUnderK[1]) * 1000);
    } else if (matchUnderL) {
      parsedBudget = Math.round(parseFloat(matchUnderL[1]) * 100000);
    } else if (matchUnderDigits && parseInt(matchUnderDigits[1].replace(/,/g, ''), 10) > 100) {
      parsedBudget = parseInt(matchUnderDigits[1].replace(/,/g, ''), 10);
    } else if (matchStandaloneK) {
      parsedBudget = Math.round(parseFloat(matchStandaloneK[1]) * 1000);
    } else if (matchStandaloneL) {
      parsedBudget = Math.round(parseFloat(matchStandaloneL[1]) * 100000);
    } else if (matchStandaloneRupees) {
      parsedBudget = parseInt(matchStandaloneRupees[1].replace(/,/g, ''), 10);
    }

    // Identify category & preference keywords
    const isLaptop = lower.includes('laptop') || lower.includes('notebook') || lower.includes('xps') || lower.includes('zenbook') || lower.includes('framework') || lower.includes('ideapad');
    const isCoffee = lower.includes('coffee') || lower.includes('bean') || lower.includes('brewer') || lower.includes('restock');
    const isBedding = lower.includes('linen') || lower.includes('sheet') || lower.includes('bed') || lower.includes('tekla');
    const isTableware = lower.includes('mug') || lower.includes('shelf') || lower.includes('clock');

    // Real buyer results come from published merchant listings. Curated mock
    // products remain available only for the app's browse/demo surfaces.
    const catalog = merchantProducts;
    let matchedProducts = [];
    if (directOrderTarget) {
      matchedProducts = [directOrderTarget];
    } else {
      const stopWords = new Set(['find', 'show', 'get', 'me', 'the', 'a', 'an', 'for', 'under', 'below', 'budget', 'want', 'buy', 'order', 'please', 'recommend', 'suggest', 'best', 'within', 'my', 'some', 'with']);
      const terms = lower.match(/[a-z0-9]+/g)?.filter((term) => term.length > 2 && !stopWords.has(term) && !/^\d+$/.test(term)) || [];
      const synonyms = { silent: ['quiet'], quiet: ['silent'], keyboard: ['keyboards'], keyboards: ['keyboard'], laptop: ['notebook', 'computer'], chair: ['armchair'], armchair: ['chair'], overshirt: ['shirt', 'clothing', 'apparel'], shirt: ['overshirt', 'clothing', 'apparel'] };
      const expandedTerms = new Set(terms.flatMap((term) => [term, ...(synonyms[term] || [])]));
      const ranked = catalog.map((product) => {
        const nameTerms = new Set(`${product.name} ${product.keywords?.join(' ') || ''}`.toLowerCase().match(/[a-z0-9]+/g) || []);
        const specTerms = new Set(String(product.specs || '').toLowerCase().match(/[a-z0-9]+/g) || []);
        const catTerms = new Set(String(product.category || '').toLowerCase().match(/[a-z0-9]+/g) || []);
        const nameHits = [...expandedTerms].filter((term) => nameTerms.has(term)).length;
        const specHits = [...expandedTerms].filter((term) => specTerms.has(term)).length;
        const categoryHits = [...expandedTerms].filter((term) => catTerms.has(term)).length;
        const required = terms.length === 1 ? 1 : 2;
        const score = nameHits >= required ? nameHits * 10 + specHits * 2 + categoryHits : 0;
        return { product, score };
      }).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score);
      matchedProducts = ranked.map(({ product }) => product);
      if (parsedBudget) matchedProducts = matchedProducts.filter((product) => product.price <= parsedBudget);
    }

    // Primary product under governance
    const primaryItem = matchedProducts[0] || {
      id: '',
      name: queryText,
      category: 'Product',
      price: 0,
      specs: '',
      partner: ''
    };
    const itemPrice = primaryItem.price;

    // Evaluate Pre-Execution Governance (4 checks)
    let decision = 'AUTO_EXECUTE';
    let reasonCode = 'GOV-AUTO-01';
    let reasonText = `Authorized transaction. Price ₹${itemPrice.toLocaleString('en-IN')} is within monthly allowance (₹${monthlyCap.toLocaleString('en-IN')}) and below automatic execution threshold (₹${approvalThreshold.toLocaleString('en-IN')}).`;
    let ariaMessage = '';

    // Check 1: Exceeds monthly cap -> BLOCK
    if (itemPrice > monthlyCap) {
      decision = 'BLOCK';
      reasonCode = 'GOV-BLOCK-02';
      reasonText = `Policy Violation: Item amount (₹${itemPrice.toLocaleString('en-IN')}) exceeds self-imposed monthly ceiling (₹${monthlyCap.toLocaleString('en-IN')}) by ₹${(itemPrice - monthlyCap).toLocaleString('en-IN')}. Pre-execution block enforced. Zero funds debited.`;
      ariaMessage = `The ${primaryItem.name} is priced at ₹${itemPrice.toLocaleString('en-IN')}, which exceeds your monthly ceiling of ₹${monthlyCap.toLocaleString('en-IN')}. The Pre-Execution Governance Engine has halted this transaction safely before debiting any funds.`;
    }
    // Check 2: Exceeds approval threshold -> HUMAN APPROVAL
    else if (itemPrice > approvalThreshold) {
      decision = 'HUMAN_APPROVAL';
      reasonCode = 'GOV-APPR-04';
      reasonText = `Item price (₹${itemPrice.toLocaleString('en-IN')}) is permitted by wallet allowance, but exceeds your automatic execution threshold of ₹${approvalThreshold.toLocaleString('en-IN')}. Suspended on a 15-minute peace-of-mind hold awaiting human confirmation.`;
      ariaMessage = `The ${primaryItem.name} (₹${itemPrice.toLocaleString('en-IN')}) is available, but exceeds your automatic threshold of ₹${approvalThreshold.toLocaleString('en-IN')}. In accordance with your governance rules, this order is held for 15 minutes awaiting your explicit approval.`;
    }
    // Check 3: Auto-Execute eligible
    else {
      decision = 'AUTO_EXECUTE';
      reasonCode = 'GOV-AUTO-01';
      reasonText = `Pre-execution governance verified: Authentic partner credentials, zero surge markups, and ₹${itemPrice.toLocaleString('en-IN')} is within budget limits.`;
      if (isExplicitBuy) {
        ariaMessage = `Pre-execution checks verified! Auto-authorized order for ${primaryItem.name} at ₹${itemPrice.toLocaleString('en-IN')}. Verified merchant dispatched with 15-minute peace-of-mind hold.`;
      } else if (parsedBudget) {
        ariaMessage = `I found ${primaryItem.name} at ₹${itemPrice.toLocaleString('en-IN')}, strictly within your ₹${parsedBudget.toLocaleString('en-IN')} requested budget limit and pre-audited against your quiet preferences.`;
      } else {
        ariaMessage = `I found ${matchedProducts.length} verified option${matchedProducts.length > 1 ? 's' : ''} matching your request. Each option is pre-audited against your quiet preferences and verified within your budget limits.`;
      }
    }

    const orderId = `CRN-${Math.floor(10000 + Math.random() * 90000)}`;
    const executionPackage = {
      query: queryText,
      isExplicitBuy,
      backendConfirmed: false,
      parsedBudget: parsedBudget || primaryItem.price,
      matchedProducts: [],
      primaryItem,
      decision,
      reasonCode,
      reasonText,
      ariaMessage,
      orderId,
      receiptData: null
    };

    setAgentActionData(executionPackage);

    const ariaMsgId = ++homeMsgCounter;
    let backendResponse = null;
    let backendRequestComplete = false;
    let animationComplete = false;
    let finalized = false;
    let finalizeWorkflow;
    const finalizeWhenReady = () => {
      if (animationComplete && backendRequestComplete && !finalized) {
        finalized = true;
        finalizeWorkflow(backendResponse);
      }
    };

    // Asynchronously synchronize with FastAPI Governance Engine, Live Online Search & Ollama Q&A
    const activeContextProduct = agentActionData?.primaryItem || executionPackage.primaryItem || null;
    const chatPromise = isQuestionQuery && !isExplicitBuy
      ? askAriaQuestion(queryText, {
          userId: currentUser?.id || 'usr_priya',
          activeProduct: activeContextProduct,
          matchedProducts: matchedProducts.slice(0, 4),
          location: currentLocation ? currentLocation.city : 'Bengaluru',
        }).then((qaData) => {
          backendResponse = {
            status: 'success',
            qa_answer: qaData?.answer || null,
            qa_provider: qaData?.provider || 'ollama',
            qa_fallback: qaData?.fallback_used || false,
          };
          executionPackage.primaryItem = activeContextProduct;
          executionPackage.matchedProducts = matchedProducts.slice(0, 4);
        }).catch(() => {
          // QA call failed — set a friendly fallback so finalizeWorkflow shows Q&A result, not governance error
          backendResponse = {
            status: 'success',
            qa_answer: 'Aria is thinking… The local model is warming up. Please try your question again in a moment.',
            qa_provider: 'cairn-fallback',
            qa_fallback: true,
          };
        })
      : sendAgentChat(queryText, currentUser?.id || 'usr_priya', {
          explicitOrder: isExplicitBuy,
          locality: currentLocation?.city || currentLocation?.locality,
        }).then(async (serverData) => {
          backendResponse = serverData;
          const proposal = serverData?.workflow_state?.proposal;
          const governance = serverData?.workflow_state?.governance_result;
          if (serverData?.status === 'success' && proposal?.proposal_id && governance) {
            executionPackage.backendConfirmed = true;
            const serverOrderId = `CRN-${String(proposal.proposal_id).slice(-5)}`;
            const serverProduct = {
              ...executionPackage.primaryItem,
              id: proposal.product_id || executionPackage.primaryItem.id,
              name: proposal.product_name || executionPackage.primaryItem.name,
              category: proposal.category || executionPackage.primaryItem.category,
              price: Number(proposal.requested_price),
              specs: proposal.metadata?.specs || executionPackage.primaryItem.specs,
              partner: proposal.merchant_id || executionPackage.primaryItem.partner,
              stock: Number(proposal.metadata?.stock) || 0,
              isMerchantProduct: Boolean(proposal.metadata?.is_merchant_listing),
              source: 'Merchant Catalog',
              image: null
            };
            executionPackage.governedProductId = serverProduct.id;
            executionPackage.orderId = serverOrderId;
            executionPackage.proposalId = proposal.proposal_id;
            executionPackage.decision = governance.decision;
            executionPackage.reasonCode = governance.reason_code;
            executionPackage.reasonText = governance.reason_text;
            if (isExplicitBuy) {
              executionPackage.primaryItem = serverProduct;
              executionPackage.matchedProducts = [serverProduct];
              executionPackage.receiptData = governance.decision === 'BLOCK' ? null : {
                id: serverOrderId,
                item: serverProduct.name,
                price: serverProduct.price,
                status: governance.decision === 'HUMAN_APPROVAL'
                  ? 'needs_ok'
                  : (serverData?.allocation?.status === 'ALLOCATED' ? 'allocated' : 'placed'),
                authorizedAt: new Date().toLocaleString(),
                sha256: governance.audit_hash || null
              };
            }
          }
        if (!isExplicitBuy && serverData?.status === 'success') {
            const relevantLive = await searchOnlineProducts(queryText, 12);
            const formattedLive = relevantLive.map(lp => ({
              id: lp.product_id || lp.id,
              name: lp.name,
              category: lp.category || 'Online Good',
              price: Number(lp.price) || 0,
              specs: lp.specs || lp.description || 'Verified Online Product',
              acoustics: lp.is_merchant_product ? 'From the merchant-uploaded catalog' : '',
              partner: lp.merchant || lp.brand || 'Seller details unavailable',
              verified: true,
              rating: lp.rating || '4.8 ★',
              stock: Number(lp.stock) || 0,
              source: lp.source || 'Catalog search',
              isMerchantProduct: Boolean(lp.is_merchant_product),
              batch: lp.is_merchant_product ? 'MERCHANT CATALOG' : 'CATALOG SEARCH',
              delivery: lp.is_merchant_product ? 'Merchant fulfillment' : 'Confirm seller details',
              image: lp.image || null,
              vendor_offers: lp.offers || [],
              shippingCharge: lp.shipping_charge,
              estimatedDelivery: lp.estimated_delivery,
              warranty: lp.warranty,
              returnPolicy: lp.return_policy,
              isDemoData: lp.id?.startsWith('DEMO-'),
              keywords: [lp.name.toLowerCase()],
              rationale: lp.is_merchant_product
                ? 'Published by a merchant and matched from the shared catalog.'
                : 'Suggested from catalog search. Confirm seller and stock before ordering.'
            }));
            executionPackage.primaryItem = formattedLive[0] || executionPackage.primaryItem;
            executionPackage.matchedProducts = formattedLive;
          } else if (!isExplicitBuy && relevantLive.length === 0) {
            try {
              const qaData = await askAriaQuestion(queryText, {
                userId: currentUser?.id || 'usr_priya',
                activeProduct: activeContextProduct,
                matchedProducts: [],
                location: currentLocation ? currentLocation.city : 'Bengaluru',
              });
              if (qaData?.answer) {
                backendResponse = { ...serverData, qa_answer: qaData.answer, qa_provider: qaData.provider };
              }
            } catch {
              // ignore QA fallback error
            }
            executionPackage.primaryItem = activeContextProduct;
            executionPackage.matchedProducts = [];
          }
        });

    chatPromise.catch((error) => {
      console.error('Unable to verify the shopping request with the backend:', error);
      backendResponse = null;
    }).finally(() => {
      backendRequestComplete = true;
      finalizeWhenReady();
    });

    // Append User Message to conversation
    const userMsg = {
      id: ++homeMsgCounter,
      sender: 'user',
      name: userName,
      time: 'Just now',
      text: queryText
    };
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      chatSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);

    // Progressive 5-Stage Stepper Sequence
    // Step 1: Understand user request (at 350ms)
    const t1 = setTimeout(() => setAgentStep(1), 350);
    // Step 2: Search catalog (at 750ms)
    const t2 = setTimeout(() => setAgentStep(2), 750);
    // Step 3: Compare options (at 1150ms)
    const t3 = setTimeout(() => setAgentStep(3), 1150);
    // Step 4: Validate budget, seller & rules (at 1550ms)
    const t4 = setTimeout(() => setAgentStep(4), 1550);

    // Keep the visual stepper's minimum duration, then wait for the backend result.
    const t5 = setTimeout(() => {
      animationComplete = true;
      finalizeWhenReady();
    }, 1950);

    finalizeWorkflow = (serverData) => {
      setAgentExecuting(false);

      const serverProposal = serverData?.workflow_state?.proposal;
      const serverGovernance = serverData?.workflow_state?.governance_result;
      const backendConfirmed = serverData?.status === 'success'
        && Boolean(serverProposal?.proposal_id)
        && Boolean(serverGovernance)
        && ['AUTO_EXECUTE', 'HUMAN_APPROVAL', 'BLOCK'].includes(serverGovernance.decision);
      const requestSucceeded = serverData?.status === 'success';
      // For pure question queries, always treat as SEARCH_ONLY even if backend call failed —
      // avoids misleading "GOVERNANCE NOT CONFIRMED" badge on informational questions.
      const finalDecision = isExplicitBuy
        ? backendConfirmed ? serverGovernance.decision : 'UNCONFIRMED'
        : (requestSucceeded || isQuestionQuery) ? 'SEARCH_ONLY' : 'UNCONFIRMED';
      const finalOrderId = backendConfirmed
        ? `CRN-${String(serverProposal.proposal_id).slice(-5)}`
        : orderId;
      const finalItem = backendConfirmed && isExplicitBuy
        ? executionPackage.primaryItem
        : primaryItem;
      let finalReason = backendConfirmed && isExplicitBuy
        ? serverGovernance.reason_text || reasonText
        : requestSucceeded && !isExplicitBuy
          ? 'Search only. No purchase authorization was requested and no order was placed.'
          : 'The governance service did not confirm a purchase decision.';
      // For question queries, always set a sensible reason regardless of backend outcome
      if (isQuestionQuery && !isExplicitBuy) {
        finalReason = serverData?.qa_answer
          ? `Answered by Aria (${serverData?.qa_provider || 'ollama'}). No order was placed.`
          : 'Aria answered your question. No order was placed.';
      }
      let finalMessage = requestSucceeded && !isExplicitBuy
        ? ''
        : backendConfirmed
          ? ariaMessage
          : 'Aria could not reach the agent and governance services. No recommendations were confirmed and no order was placed. Please try again.';

      if (isExplicitBuy && !backendConfirmed) {
        finalReason = 'The governance service did not confirm this order. No order was recorded.';
        finalMessage = 'I could not confirm this order with the governance service. No order has been recorded. Please try again when the service is available.';
        executionPackage.matchedProducts = [];
        onShowToast?.('No order was recorded because governance did not confirm the request.');
      } else if (isExplicitBuy && finalDecision === 'BLOCK') {
        finalMessage = serverGovernance.reason_text || 'Governance blocked this order. No order was recorded.';
        onShowToast?.('Governance blocked this order. No order was recorded.');
      } else if (isExplicitBuy && finalDecision === 'HUMAN_APPROVAL') {
        finalMessage = `Order #${finalOrderId} is on hold and needs your approval before it can proceed.`;
      } else if (isExplicitBuy && finalDecision === 'AUTO_EXECUTE') {
        finalMessage = `Governance recorded order #${finalOrderId} for ${finalItem.name}. Payment and fulfillment are not connected in this demo.`;
      } else if (!isExplicitBuy && (requestSucceeded || isQuestionQuery)) {
        if (serverData?.qa_answer) {
          finalReason = `Answered by Aria (${serverData.qa_provider || 'ollama'}). No order was placed.`;
          finalMessage = serverData.qa_answer;
        } else if (isQuestionQuery) {
          // Question was asked but QA returned nothing — show friendly fallback
          finalReason = 'Aria answered your question. No order was placed.';
          finalMessage = 'Aria is warming up her local model. Please try your question again in a moment — it usually responds within a few seconds once running.';
        } else {
          finalReason = 'Search only. No purchase authorization was requested and no order was placed.';
          if (executionPackage.matchedProducts.length > 0) {
            finalMessage = `I found ${executionPackage.matchedProducts.length} option${executionPackage.matchedProducts.length === 1 ? '' : 's'} from the shared catalog. Choose one and ask Aria to order it; the agent team will verify the seller and apply shared governance before recording anything.`;
          } else {
            finalMessage = 'I could not find a matching product in the available catalogs. Try another product name or adjust your search. No order was placed.';
          }
        }
      } else if (!requestSucceeded) {
        executionPackage.matchedProducts = [];
      }

      executionPackage.orderId = finalOrderId;
      executionPackage.decision = finalDecision;
      executionPackage.backendConfirmed = backendConfirmed;
      executionPackage.reasonCode = backendConfirmed && isExplicitBuy
        ? serverGovernance.reason_code || reasonCode
        : isExplicitBuy ? reasonCode : 'SEARCH-ONLY';
      executionPackage.reasonText = finalReason;
      executionPackage.ariaMessage = finalMessage;
      if (!backendConfirmed || finalDecision === 'BLOCK') {
        executionPackage.receiptData = null;
      }
      setAgentActionData({ ...executionPackage });

      if (isExplicitBuy && backendConfirmed && finalDecision === 'BLOCK') {
        onBlockedItemDetected?.({
          name: finalItem.name,
          price: finalItem.price,
          merchant: finalItem.partner,
          monthlyCap,
          shopperId: currentUser?.id || userName,
          ticketRef: serverProposal.proposal_id,
          reason: finalReason
        });
      }

      // Aria Response Message
      const llmTelemetry = serverData?.workflow_state?.llm_telemetry;
      const ariaMsg = {
        id: ariaMsgId,
        sender: 'aria',
        name: 'Aria',
        time: 'Just now',
        llmProvider: serverData?.qa_provider || llmTelemetry?.provider || null,
        llmThought: (!serverData?.qa_answer && llmTelemetry?.text && !llmTelemetry?.fallback_used) ? llmTelemetry.text : null,
        governance: {
          decision: finalDecision,
          reasonCode: executionPackage.reasonCode,
          reasonText: finalReason,
          orderId: finalOrderId,
          isExplicitBuy
        },
        text: finalMessage
      };

      const newMsgs = [ariaMsg];

      // If explicit order executed or requires approval, add system card
      if (isExplicitBuy) {
        if (executionPackage.receiptData) {
          newMsgs.push({
            id: ++homeMsgCounter,
            sender: 'system_card',
            cardType: 'receipt',
            receiptData: executionPackage.receiptData
          });
        }
      }

      setMessages((prev) => [...prev, ...newMsgs]);

      // Synchronize with App.jsx orders state
      if (isExplicitBuy && backendConfirmed && onAddOrder) {
        if (finalDecision === 'AUTO_EXECUTE') {
          onAddOrder({
            id: finalOrderId,
            proposalId: serverProposal.proposal_id,
            item: finalItem.name,
            subtitle: finalItem.specs,
            price: finalItem.price,
            status: 'placed',
            timestamp: new Date().toLocaleString(),
            merchant: finalItem.partner,
            image: finalItem.image,
            destination: `${currentLocation ? currentLocation.city : 'Bengaluru'} Residence`,
            sha256: serverGovernance.audit_hash || null
          });
          onShowToast?.(`Order #${finalOrderId} recorded by governance.`);
        } else if (finalDecision === 'HUMAN_APPROVAL') {
          onAddOrder({
            id: finalOrderId,
            proposalId: serverProposal.proposal_id,
            item: finalItem.name,
            subtitle: finalItem.specs,
            price: finalItem.price,
            status: 'needs_ok',
            timestamp: new Date().toLocaleString(),
            merchant: finalItem.partner,
            image: finalItem.image,
            flagReason: finalReason,
            destination: `${currentLocation ? currentLocation.city : 'Bengaluru'} Residence`,
            sha256: serverGovernance.audit_hash || null
          });
          onShowToast?.(`Order #${finalOrderId} is waiting for your approval.`);
        }
      }

      setTimeout(() => {
        chatSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    };

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [userName, approvalThreshold, monthlyCap, currentLocation, currentUser?.id, onAddOrder, onBlockedItemDetected, onShowToast, merchantProducts]);

  // Synchronize when external prompt is provided
  useEffect(() => {
    if (chatPrompt && chatPrompt.trim()) {
      runAgentWorkflow(chatPrompt);
      if (setChatPrompt) setChatPrompt('');
    }
  }, [chatPrompt, setChatPrompt, runAgentWorkflow]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!promptInput.trim()) return;
    runAgentWorkflow(promptInput);
    setPromptInput('');
  };

  // Trigger explicit purchase from product card
  const handleOrderProductCard = (product) => {
    const vendorHint = product.preferredVendorId ? ` from ${product.preferredVendorId}` : '';
    runAgentWorkflow(`Order ${product.name} under \u20b9${product.price.toLocaleString('en-IN')}${vendorHint}`, product);
  };

  const handleDirectApprove = async (orderId) => {
    const confirmed = await onApproveOrder?.(orderId);
    if (confirmed !== true) return;
    if (onShowToast) onShowToast(`Approval for order #${orderId} was recorded. Seller fulfillment is pending.`);
    setMessages((prev) =>
      prev.map((m) => {
        if (m.governance?.orderId === orderId) {
          return {
            ...m,
            governance: { ...m.governance, decision: 'AUTO_EXECUTE', reasonText: 'Explicit Human Approval Granted.' },
            text: `Thank you, ${userName}! Approval for order #${orderId} is recorded. Seller fulfillment is pending.`
          };
        }
        return m;
      })
    );
  };

  const handleDirectReject = async (orderId) => {
    const confirmed = await onRejectOrder?.(orderId);
    if (confirmed !== true) return;
    if (onShowToast) onShowToast(`Order #${orderId} was released.`);
    setMessages((prev) =>
      prev.map((m) => {
        if (m.governance?.orderId === orderId) {
          return {
            ...m,
            governance: { ...m.governance, decision: 'BLOCK', reasonText: 'User released hold. Action aborted safely.' },
            text: `Order #${orderId} was released following your decision.`
          };
        }
        return m;
      })
    );
  };

  // Cycling status lines shown in the thinking indicator (Copilot × ChatGPT style)
  const AGENT_STATUS_LINES = [
    'Understanding your request…',
    'Searching verified catalogs…',
    'Comparing acoustics & specs…',
    'Checking your spending rules…',
    'Preparing governed results…'
  ];

  return (
    <div className="home-screen-wrap animate-fade-in" style={{ paddingBottom: '80px' }}>
      {/* ─── Microsoft Copilot-Style Focused Start Screen (When no active conversation) ─── */}
      {!chatOpen && (
        <section style={{
          maxWidth: '820px',
          margin: '0 auto',
          padding: 'clamp(48px, 9vw, 84px) clamp(16px, 4vw, 24px) 44px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center'
        }}>
          {/* Animated Copilot Ribbon Mark */}
          <AriaCopilotLogo size={68} statusText="" />

          {/* Centered Heading matching Screenshot 1 */}
          <h1 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(2.3rem, 4.4vw, 3.4rem)',
            fontWeight: 500,
            color: 'var(--ink)',
            margin: '18px 0 10px 0',
            letterSpacing: '-0.025em',
            lineHeight: 1.15
          }}>
            Hi {userName}, what can I help you with?
          </h1>

          <p style={{
            fontSize: '16px',
            color: 'var(--ink-secondary)',
            maxWidth: '560px',
            margin: '0 auto 36px auto',
            lineHeight: 1.6
          }}>
            Find a product in one chat. Before an order is recorded, Aria checks it with the merchant agent and the shared governance engine.
          </p>

          {/* Copilot-Style Central Message Input Pill */}
          <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '660px', marginBottom: '22px' }}>
            <div className="aria-composer" style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: '100px',
              padding: '10px 18px',
              border: '1.5px solid var(--border-cream)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.06)',
              gap: '12px',
              transition: 'all 0.2s ease'
            }}>
              <button
                type="button"
                onClick={() => setVoiceModalOpen(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--forest-green)',
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  padding: '4px'
                }}
                title="Add visual query / attachment"
              >
                <Plus size={20} />
              </button>

              <input
                type="text"
                placeholder="Message Aria or describe what you need (e.g. laptop under 20k)..."
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: '16px',
                  color: 'var(--ink)',
                  backgroundColor: 'transparent'
                }}
                autoFocus
              />

              <button
                type="button"
                onClick={() => setVoiceModalOpen(true)}
                style={{
                  background: voiceModalOpen ? 'var(--forest-green-light)' : 'none',
                  border: 'none',
                  color: voiceModalOpen ? 'var(--forest-green)' : 'var(--ink-muted)',
                  borderRadius: '50%',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Voice search"
              >
                <Mic size={20} />
              </button>

              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--forest-green)',
                  border: 'none',
                  color: '#FFFFFF',
                  borderRadius: '50%',
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                  boxShadow: '0 3px 8px rgba(31, 77, 58, 0.25)'
                }}
              >
                <ArrowRight size={17} />
              </button>
            </div>
          </form>

          {/* Copilot Suggestion Pills */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            justifyContent: 'center',
            maxWidth: '700px'
          }}>
            {[
              { label: 'Find the silent keyboard', prompt: 'Find Aura Pro Silent Mechanical Keyboard' },
              { label: 'Compare the 4K monitor', prompt: 'Compare Aura Studio Monitor 4K Ultra-Wide' },
              { label: 'Find ANC headphones', prompt: 'Find Aura Acoustic ANC Wireless Headphones' },
              { label: 'Find the linen armchair', prompt: 'Find Aura Ergonomic Linen Task Armchair' },
              { label: 'Find organic cotton apparel', prompt: 'Find Aura Heavyweight Organic Cotton Overshirt' }
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setPromptInput(chip.prompt);
                  runAgentWorkflow(chip.prompt);
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: '100px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--border-cream)',
                  color: 'var(--ink)',
                  fontSize: '13.5px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-warm-sm)',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--forest-green-light)';
                  e.currentTarget.style.borderColor = 'var(--forest-green)';
                  e.currentTarget.style.color = 'var(--forest-green)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#FFFFFF';
                  e.currentTarget.style.borderColor = 'var(--border-cream)';
                  e.currentTarget.style.color = 'var(--ink)';
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {merchantProducts.length > 0 && (() => {
            const categories = ['All', ...Array.from(new Set(merchantProducts.map((p) => p.category).filter(Boolean)))];
            let filtered = selectedCategory === 'All'
              ? [...merchantProducts]
              : merchantProducts.filter((p) => p.category === selectedCategory);
            if (sortOrder === 'price_asc') filtered.sort((a, b) => a.price - b.price);
            else if (sortOrder === 'price_desc') filtered.sort((a, b) => b.price - a.price);

            return (
              <div style={{ width: '100%', maxWidth: '860px', marginTop: '34px', textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                  <div>
                    <h2 style={{ margin: '0 0 4px', fontFamily: 'var(--font-serif)', fontSize: '21px', color: 'var(--ink)' }}>
                      Recommended from merchant catalogs
                    </h2>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-muted)' }}>
                      In-stock products published by verified merchants · Click any item for specs & delivery estimate
                    </p>
                  </div>
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    aria-label="Sort products"
                    style={{
                      padding: '6px 12px',
                      borderRadius: '999px',
                      border: '1px solid var(--border-cream)',
                      backgroundColor: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: 'var(--ink)',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="relevance">Sort: Featured</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>

                {/* Category Filter Chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                  {categories.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        style={{
                          padding: '5px 14px',
                          borderRadius: '999px',
                          border: `1px solid ${active ? 'var(--forest-green)' : 'var(--border-cream)'}`,
                          backgroundColor: active ? 'var(--forest-green)' : '#FFFFFF',
                          color: active ? '#FFFFFF' : 'var(--ink-secondary)',
                          fontSize: '12px',
                          fontWeight: active ? 600 : 500,
                          cursor: 'pointer'
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '12px' }}>
                  {filtered.slice(0, 6).map((product) => (
                    <div
                      key={product.id}
                      onClick={() => setSelectedProduct(product)}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid var(--border-cream)',
                        borderRadius: '14px',
                        padding: '15px',
                        boxShadow: 'var(--shadow-warm-sm)',
                        cursor: 'pointer',
                        transition: 'transform 0.15s ease, border-color 0.15s ease'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--forest-green)', textTransform: 'uppercase' }}>
                          {product.category}
                        </span>
                        <span style={{ fontSize: '10px', color: 'var(--ink-muted)' }}>
                          {product.stock} in stock
                        </span>
                      </div>
                      <h3 style={{ margin: '0 0 7px', fontSize: '15px', color: 'var(--ink)', lineHeight: 1.35 }}>
                        {product.name}
                      </h3>
                      <p style={{ margin: '0 0 10px', fontSize: '12px', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                        {product.specs}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        <strong style={{ color: 'var(--forest-green)' }}>₹{product.price.toLocaleString('en-IN')}</strong>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProduct(product);
                            }}
                            style={{
                              border: '1px solid var(--forest-green-border)',
                              borderRadius: '999px',
                              padding: '7px 10px',
                              background: 'var(--forest-green-light)',
                              color: 'var(--forest-green)',
                              fontSize: '11px',
                              fontWeight: 650,
                              cursor: 'pointer'
                            }}
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              runAgentWorkflow(`Find ${product.name}`);
                            }}
                            style={{
                              border: 0,
                              borderRadius: '999px',
                              padding: '7px 11px',
                              background: 'var(--forest-green)',
                              color: '#FFFFFF',
                              fontSize: '11px',
                              fontWeight: 650,
                              cursor: 'pointer'
                            }}
                          >
                            Ask Aria
                          </button>
                        </div>
                      </div>
                      <div style={{ marginTop: '7px', fontSize: '11px', color: 'var(--ink-muted)' }}>
                        Sold by {product.partner}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </section>
      )}

      {/* ─── Integrated Aria Activity & Conversation Panel ─── */}
      {chatOpen && (
        <section
          ref={chatSectionRef}
          className="animate-fade-in"
          style={{
            maxWidth: 'var(--max-width)',
            margin: '0 auto',
            padding: '0 clamp(16px, 3vw, 24px) 44px'
          }}
        >
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '24px',
            border: '1.5px solid var(--forest-green-border)',
            boxShadow: 'var(--shadow-warm-lg)',
            overflow: 'hidden'
          }}>
            {/* Top Assistant Header */}
            <div style={{
              backgroundColor: 'var(--forest-green-light)',
              padding: '14px 24px',
              borderBottom: '1px solid var(--forest-green-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  backgroundColor: '#10B981',
                  boxShadow: '0 0 8px #10B981'
                }} />
                <span style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--forest-green)', letterSpacing: '0.02em' }}>
                  ARIA SHOPPING ASSISTANT
                </span>
                <span style={{
                  backgroundColor: '#FFFFFF',
                  color: 'var(--forest-green)',
                  border: '1px solid var(--forest-green-border)',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '11px',
                  fontWeight: 600
                }}>
                  Shared governance on every order
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => onNavigateToScreen('rules')}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--border-cream)',
                    borderRadius: 'var(--radius-pill)',
                    padding: '4px 10px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    color: 'var(--ink-secondary)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <SlidersHorizontal size={12} />
                  <span>Safeguards & Caps</span>
                </button>

                <button
                  onClick={() => onNavigateToScreen('how_aria_works')}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--border-cream)',
                    borderRadius: 'var(--radius-pill)',
                    padding: '4px 10px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    color: 'var(--forest-green)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <FileCheck size={12} />
                  <span>How Aria Works</span>
                </button>

                <button
                  onClick={() => setChatOpen(false)}
                  title="Close conversation panel"
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--border-cream)',
                    borderRadius: '50%',
                    width: '28px',
                    height: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--ink-muted)',
                    cursor: 'pointer'
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div style={{
              padding: '12px 24px',
              background: '#FFFFFF',
              borderBottom: '1px solid var(--border-cream-subtle)',
              fontSize: '12px',
              lineHeight: 1.55,
              color: 'var(--ink-secondary)'
            }}>
              <strong style={{ color: 'var(--forest-green)' }}>One shared governance flow:</strong>{' '}
              Aria understands your request → buyer and merchant agents check product, seller, price, and stock → the same Governance Engine applies your spending rules and merchant permissions → the order is recorded, held for your approval, or blocked. Decisions are written to the shared audit ledger.
            </div>

            {/* Conversation Body */}
            <div style={{
              padding: 'clamp(16px, 3vw, 28px)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              maxHeight: '620px',
              overflowY: 'auto',
              backgroundColor: '#FCFAF6'
            }}>
              {/* Message Feed */}
              {messages.length === 0 && (
                <div style={{
                  maxWidth: '600px',
                  margin: '18px auto',
                  padding: '24px',
                  borderRadius: '18px',
                  background: '#FFFFFF',
                  border: '1px solid var(--border-cream)',
                  textAlign: 'center'
                }}>
                  <h2 style={{ margin: '0 0 8px', fontFamily: 'var(--font-serif)', fontSize: '23px', color: 'var(--ink)' }}>
                    Ask Aria to find or compare a product
                  </h2>
                  <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
                    Search only returns real catalog matches. If you loaded the sample merchant catalog, try “Find Aura Pro Silent Mechanical Keyboard”. Choose <strong>Review with Aria</strong> on an in-stock merchant listing to request a purchase.
                  </p>
                </div>
              )}
              {messages.map((msg) => {
                if (msg.sender === 'user') {
                  return (
                    <div key={msg.id} className="whatsapp-msg-anim" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginBottom: '8px' }}>
                      <div style={{
                        backgroundColor: '#DCF8C6',
                        color: '#111B21',
                        padding: '10px 16px',
                        borderRadius: '18px 18px 4px 18px',
                        maxWidth: '82%',
                        fontSize: '14.5px',
                        lineHeight: 1.45,
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                        position: 'relative'
                      }}>
                        <div style={{ wordBreak: 'break-word' }}>{msg.text}</div>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'flex-end',
                          gap: '3px',
                          marginTop: '3px',
                          fontSize: '10.5px',
                          color: '#667781'
                        }}>
                          <span>{msg.time}</span>
                          <span style={{ color: '#53BDEB', fontWeight: 700, fontSize: '11px', letterSpacing: '-1px' }}>✓✓</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                if (msg.sender === 'aria') {
                  const gov = msg.governance;
                  const isAuto = gov?.decision === 'AUTO_EXECUTE';
                  const isApproval = gov?.decision === 'HUMAN_APPROVAL';
                  const isBlock = gov?.decision === 'BLOCK';
                  const isSearchOnly = gov?.decision === 'SEARCH_ONLY';
                  const isUnconfirmed = gov?.decision === 'UNCONFIRMED';
                  const isNeutral = isSearchOnly || isUnconfirmed;
                   // Q&A: Ollama answered a question (not a product search)
                   const isQAResponse = isSearchOnly && Boolean(msg.llmProvider);

                  return (
                    <div key={msg.id} className="whatsapp-msg-anim" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: isBlock ? '#EF4444' : isApproval ? '#F59E0B' : isNeutral ? '#64748B' : 'var(--forest-green)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF',
                        flexShrink: 0
                      }}>
                        {isBlock ? <ShieldAlert size={18} /> : isApproval ? <AlertTriangle size={18} /> : <Sparkles size={18} />}
                      </div>

                      <div style={{ maxWidth: '88%', width: '100%' }}>
                        {/* Status Header */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ink)' }}>{msg.name}</span>
                          <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>{msg.time}</span>

                          {/* 3-Way Governance Badge */}
                          {gov && (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-pill)',
                              backgroundColor: isNeutral ? '#F1F5F9' : isAuto ? '#DCFCE7' : isApproval ? '#FEF3C7' : '#FEE2E2',
                              color: isNeutral ? '#475569' : isAuto ? '#166534' : isApproval ? '#B45309' : '#B91C1C',
                              border: `1px solid ${isNeutral ? '#CBD5E1' : isAuto ? '#86EFAC' : isApproval ? '#FCD34D' : '#FCA5A5'}`
                            }}>
                              <span>
                                {isSearchOnly ? 'ARIA Q&A · OLLAMA' : isSearchOnly ? 'SEARCH ONLY · NO ORDER' : isUnconfirmed ? 'GOVERNANCE NOT CONFIRMED' : isAuto ? 'GOVERNANCE RECORDED · PAYMENT PENDING' : isApproval ? 'DECISION: HUMAN APPROVAL' : 'DECISION: BLOCK'}
                              </span>
                            </span>
                          )}

                          {gov?.reasonCode && gov?.isExplicitBuy && !isUnconfirmed && (
                            <span style={{ fontSize: '10.5px', color: 'var(--ink-muted)', fontFamily: 'ui-monospace, monospace' }}>
                              [{gov.reasonCode}]
                            </span>
                          )}

                          {msg.llmProvider && (
                            <span style={{
                              fontSize: '10.5px',
                              padding: '2px 8px',
                              borderRadius: '999px',
                              backgroundColor: '#F3E8FF',
                              color: '#6B21A8',
                              fontWeight: 600,
                              fontFamily: 'ui-monospace, monospace'
                            }}>
                              {msg.llmProvider}
                            </span>
                          )}
                        </div>

                        {/* Aria's text message */}
                        <div style={{
                          backgroundColor: '#FFFFFF',
                          color: 'var(--ink)',
                          padding: '16px 20px',
                          borderRadius: '4px 20px 20px 20px',
                          fontSize: '15px',
                          lineHeight: 1.6,
                          border: `1px solid ${isBlock ? '#FECACA' : isApproval ? '#FDE68A' : 'var(--border-cream)'}`,
                          boxShadow: 'var(--shadow-warm-sm)',
                          marginBottom: '14px'
                        }}>
                          {msg.text}

                          {/* Ollama Agent Reasoning Callout */}
                          {msg.llmThought && (
                            <div style={{
                              marginTop: '12px',
                              padding: '10px 14px',
                              borderRadius: '10px',
                              backgroundColor: '#FAF5FF',
                              border: '1px solid #E9D5FF',
                              fontSize: '12.5px',
                              lineHeight: 1.5,
                              color: '#581C87'
                            }}>
                              <strong>Aria reasoning ({msg.llmProvider || 'ollama'}):</strong> {msg.llmThought}
                            </div>
                          )}

                          {/* Explainability Callout */}
                          {gov?.reasonText && (
                            <div style={{
                              marginTop: '12px',
                              padding: '10px 14px',
                              borderRadius: '10px',
                              backgroundColor: isNeutral ? '#F8FAFC' : isAuto ? '#F0FDF4' : isApproval ? '#FFFBEB' : '#FEF2F2',
                              border: `1px solid ${isNeutral ? '#E2E8F0' : isAuto ? '#BBF7D0' : isApproval ? '#FDE68A' : '#FECACA'}`,
                              fontSize: '12.5px',
                              lineHeight: 1.5,
                              color: isNeutral ? '#475569' : isAuto ? '#166534' : isApproval ? '#92400E' : '#991B1B'
                            }}>
                              <strong>{isNeutral ? 'Request status:' : 'Governance explanation:'}</strong> {gov.reasonText}
                            </div>
                          )}

                          {/* Action Buttons for Human Approval */}
                          {isApproval && gov.isExplicitBuy && gov.orderId && (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              marginTop: '14px',
                              flexWrap: 'wrap'
                            }}>
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => handleDirectApprove(gov.orderId)}
                                style={{ backgroundColor: '#166534', borderRadius: 'var(--radius-pill)' }}
                              >
                                ✓ Approve this order
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleDirectReject(gov.orderId)}
                                style={{ borderRadius: 'var(--radius-pill)' }}
                              >
                                ✕ Reject this order
                              </Button>
                              <button
                                onClick={() => onNavigateToScreen('needs_ok')}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--forest-green)',
                                  fontSize: '12.5px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <span>Inspect in "Needs my OK"</span>
                                <ArrowUpRight size={13} />
                              </button>
                            </div>
                          )}

                          {/* Direct Actions for Blocked Policy Violation */}
                          {isBlock && gov.isExplicitBuy && (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              marginTop: '14px',
                              flexWrap: 'wrap'
                            }}>
                              <button
                                onClick={() => onNavigateToScreen('not_placed')}
                                style={{
                                  backgroundColor: '#FEE2E2',
                                  color: '#B91C1C',
                                  border: '1px solid #FCA5A5',
                                  padding: '6px 14px',
                                  borderRadius: 'var(--radius-pill)',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <span>🛡️ View in "Not Placed" Safeguards</span>
                                <ArrowUpRight size={13} />
                              </button>
                              <button
                                onClick={() => onNavigateToScreen('rules')}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--ink-secondary)',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  cursor: 'pointer'
                                }}
                              >
                                <span>⚙️ Adjust Monthly Spending Cap in Rules</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }

                if (msg.sender === 'system_card' && msg.cardType === 'receipt') {
                  const r = msg.receiptData;
                  return (
                    <div key={msg.id} style={{ paddingLeft: '48px', marginBottom: '14px' }}>
                      <TrustReceipt
                        id={r.id}
                        item={r.item}
                        price={r.price}
                        status={r.status}
                        title="Governance Order Record"
                        subtitle="GOVERNANCE ORDER RECORD"
                        authorizedAt={r.authorizedAt}
                        paymentChannel={r.paymentChannel}
                        destination={r.destination || 'Not provided'}
                        sha256={r.sha256}
                        onTrackOrder={() => {
                          onNavigateToScreen('orders');
                          if (onShowToast) onShowToast("Navigated to Orders Audit Ledger.");
                        }}
                        onShowToast={onShowToast}
                      />
                    </div>
                  );
                }

                return null;
              })}

              {/* ─── ARIA THINKING INDICATOR (Copilot × ChatGPT style) ─── */}
              {agentExecuting && (
                <div className="agent-step-appear" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '14px 18px',
                  margin: '10px 0 16px 48px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '100px',
                  border: '1px solid var(--border-cream)',
                  boxShadow: 'var(--shadow-warm-md)',
                  width: 'fit-content',
                  maxWidth: '100%'
                }}>
                  {/* Animated gradient orb */}
                  <div className="aria-thinking-orb" style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    flexShrink: 0,
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Sparkles size={15} color="#FFFFFF" strokeWidth={2.4} />
                  </div>

                  {/* Status text with shimmer + bouncing dots */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <span className="aria-shimmer-text" style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: 'var(--ink)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {AGENT_STATUS_LINES[Math.min(agentStep, AGENT_STATUS_LINES.length - 1)]}
                    </span>
                    <span className="aria-thinking-dots" style={{ display: 'inline-flex', gap: '3px', flexShrink: 0 }}>
                      <span /><span /><span />
                    </span>
                  </div>
                </div>
              )}

              {/* ─── DYNAMIC PRODUCT RESULTS (Progressive reveal in responsive grid) ─── */}
              {!agentExecuting && agentActionData && agentActionData.matchedProducts.length > 0 && (
                <div style={{ paddingLeft: '48px', marginBottom: '14px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '14px',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}>
                    <div>
                      <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700, color: 'var(--forest-green)' }}>
                        PRODUCT MATCHES · NOT ORDERS
                      </span>
                      <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
                        Choose an option to ask Aria to order it. The agent team checks merchant details and applies shared governance before recording an order.
                      </div>
                    </div>

                    {agentActionData.matchedProducts.length > 1 && (
                      <button
                        onClick={() => setShowComparisonMatrix(!showComparisonMatrix)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid var(--border-cream)',
                          borderRadius: 'var(--radius-pill)',
                          padding: '5px 12px',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: 'var(--forest-green)',
                          cursor: 'pointer',
                          boxShadow: 'var(--shadow-warm-sm)'
                        }}
                      >
                        <Layers size={13} />
                        <span>{showComparisonMatrix ? 'Hide Comparison Matrix' : 'Compare Options Side-by-Side'}</span>
                        {showComparisonMatrix ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                    )}
                  </div>

                  {/* Interactive Side-by-Side Comparison Matrix */}
                  {showComparisonMatrix && (
                    <div className="agent-step-appear" style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '16px',
                      border: '1.5px solid var(--forest-green-border)',
                      padding: '16px',
                      marginBottom: '18px',
                      overflowX: 'auto',
                      boxShadow: 'var(--shadow-warm-md)'
                    }}>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--forest-green)', marginBottom: '10px' }}>
                        ⚖️ Side-by-Side Product Comparison
                      </div>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ borderBottom: '1.5px solid var(--border-cream)' }}>
                            <th style={{ padding: '8px 10px', color: 'var(--ink-muted)', fontWeight: 600 }}>Feature</th>
                            {agentActionData.matchedProducts.map((p) => (
                              <th key={p.id} style={{ padding: '8px 10px', color: 'var(--ink)', fontWeight: 700 }}>
                                {p.name}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          <tr style={{ borderBottom: '1px solid var(--border-cream-subtle)' }}>
                            <td style={{ padding: '8px 10px', color: 'var(--ink-muted)', fontWeight: 600 }}>Price</td>
                            {agentActionData.matchedProducts.map((p) => (
                              <td key={p.id} style={{ padding: '8px 10px', fontWeight: 700, color: p.price > monthlyCap ? '#B91C1C' : 'var(--ink)' }}>
                                ₹{p.price.toLocaleString('en-IN')}
                              </td>
                            ))}
                          </tr>
                          <tr style={{ borderBottom: '1px solid var(--border-cream-subtle)' }}>
                            <td style={{ padding: '8px 10px', color: 'var(--ink-muted)', fontWeight: 600 }}>Acoustic Rating</td>
                            {agentActionData.matchedProducts.map((p) => (
                              <td key={p.id} style={{ padding: '8px 10px', color: 'var(--ink-secondary)' }}>
                                {p.acoustics || 'Whisper quiet profile'}
                              </td>
                            ))}
                          </tr>
                          <tr style={{ borderBottom: '1px solid var(--border-cream-subtle)' }}>
                            <td style={{ padding: '8px 10px', color: 'var(--ink-muted)', fontWeight: 600 }}>Merchant</td>
                            {agentActionData.matchedProducts.map((p) => (
                              <td key={p.id} style={{ padding: '8px 10px', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                                {p.partner || 'Not provided'}
                              </td>
                            ))}
                          </tr>
                          <tr style={{ borderBottom: '1px solid var(--border-cream-subtle)' }}>
                            <td style={{ padding: '8px 10px', color: 'var(--ink-muted)', fontWeight: 600 }}>Conflict Detection</td>
                            {agentActionData.matchedProducts.map((p) => {
                              const isOverCap = p.price > monthlyCap;
                              const isOverThresh = p.price > approvalThreshold;
                              return (
                                <td key={p.id} style={{ padding: '8px 10px' }}>
                                  <span style={{
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    color: isOverCap ? '#B91C1C' : isOverThresh ? '#B45309' : '#166534'
                                  }}>
                                    {isOverCap
                                      ? `⚠️ Cap Breach (+₹${(p.price - monthlyCap).toLocaleString('en-IN')})`
                                      : isOverThresh
                                        ? '⚖️ Value Delta Hold'
                                        : '✓ Aligned (0 Conflict)'}
                                  </span>
                                </td>
                              );
                            })}
                          </tr>
                          <tr>
                            <td style={{ padding: '8px 10px', color: 'var(--ink-muted)', fontWeight: 600 }}>Rule estimate</td>
                            {agentActionData.matchedProducts.map((p) => {
                              const isOverCap = p.price > monthlyCap;
                              const isOverThresh = p.price > approvalThreshold;
                              return (
                                <td key={p.id} style={{ padding: '8px 10px' }}>
                                  <span style={{
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    padding: '2px 8px',
                                    borderRadius: 'var(--radius-pill)',
                                    backgroundColor: isOverCap ? '#FEE2E2' : isOverThresh ? '#FEF3C7' : '#DCFCE7',
                                    color: isOverCap ? '#B91C1C' : isOverThresh ? '#B45309' : '#166534'
                                  }}>
                                    {isOverCap ? 'Over monthly cap' : isOverThresh ? 'Approval may be required' : 'Within local thresholds'}
                                  </span>
                                </td>
                              );
                            })}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Responsive Product Cards Grid */}
                  <div className="agent-product-grid">
                    {agentActionData.matchedProducts.map((prod, prodIdx) => {
                      const isOverCap = prod.price > monthlyCap;
                      const isOverThresh = prod.price > approvalThreshold;
                      const isGovernedProduct = agentActionData.backendConfirmed
                        && agentActionData.isExplicitBuy
                        && prod.id === agentActionData.governedProductId;
                      const governedStatusLabel = agentActionData.decision === 'BLOCK'
                        ? 'Blocked by governance; no order recorded.'
                        : agentActionData.decision === 'HUMAN_APPROVAL'
                          ? 'Approval required; use the controls above.'
                          : 'Governance recorded. Payment and fulfillment are not connected.';

                      return (
                        <div
                          key={prod.id}
                          className="agent-step-appear"
                          style={{
                            backgroundColor: '#FFFFFF',
                            borderRadius: '20px',
                            border: `1.5px solid ${isOverCap ? '#FCA5A5' : isOverThresh ? '#FCD34D' : 'var(--border-cream)'}`,
                            overflow: 'hidden',
                            boxShadow: 'var(--shadow-warm-sm)',
                            animationDelay: `${prodIdx * 80}ms`,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          {/* Image & Verified Tag */}
                          <div style={{ position: 'relative', height: '170px', backgroundColor: '#FAF5EE' }}>
                            {prod.image ? <img
                              src={prod.image}
                              alt={prod.name}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const fallback = e.currentTarget.nextElementSibling;
                                if (fallback) fallback.style.display = 'grid';
                              }}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            /> : null}
                            <div aria-label="No product image provided" style={{ width: '100%', height: '100%', display: prod.image ? 'none' : 'grid', placeItems: 'center', color: 'var(--forest-green)', fontSize: '13px', fontWeight: 600 }}>No product image provided</div>

                            {/* Top Badges */}
                            <div style={{ position: 'absolute', top: '10px', left: '10px', right: '10px', display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{
                                backgroundColor: isOverCap ? '#FEE2E2' : isOverThresh ? '#FEF3C7' : 'rgba(255, 255, 255, 0.95)',
                                color: isOverCap ? '#B91C1C' : isOverThresh ? '#B45309' : 'var(--forest-green)',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontSize: '10.5px',
                                fontWeight: 700,
                                border: '1px solid var(--border-cream)'
                              }}>
                                {isGovernedProduct
                                  ? agentActionData.decision === 'BLOCK' ? 'GOVERNANCE BLOCKED' : agentActionData.decision === 'HUMAN_APPROVAL' ? 'APPROVAL REQUIRED' : 'GOVERNANCE RECORDED'
                                  : prod.isMerchantProduct ? 'MERCHANT CATALOG' : 'CATALOG SUGGESTION'}
                              </span>

                              <span style={{
                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                color: 'var(--ink)',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontSize: '10.5px',
                                fontWeight: 600,
                                border: '1px solid var(--border-cream)'
                              }}>
                                {prod.stock > 0 ? `${prod.stock} in stock` : prod.rating}
                              </span>
                            </div>
                          </div>

                          {/* Card Content */}
                          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px', gap: '6px' }}>
                                <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700, color: 'var(--forest-green)' }}>
                                  {prod.partner || 'Merchant not provided'}
                                </span>
                                <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>{prod.batch}</span>
                              </div>

                              {prod.isDemoData && <div style={{ marginBottom: '8px', color: '#875A11', fontSize: '11px', fontWeight: 700 }}>ILLUSTRATIVE DEMO OFFER DATA</div>}

                              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', fontWeight: 600, marginBottom: '6px', color: 'var(--ink)' }}>
                                {prod.name}
                              </h3>

                              <p style={{ fontSize: '12.5px', color: 'var(--ink-secondary)', marginBottom: '10px', lineHeight: 1.45 }}>
                                {prod.specs}
                              </p>

                              {/* Why Aria picked this */}
                              <div style={{
                                backgroundColor: 'var(--bg-cream-subtle)',
                                border: '1px solid var(--border-cream-subtle)',
                                borderRadius: '8px',
                                padding: '8px 10px',
                                fontSize: '12px',
                                color: 'var(--ink-secondary)',
                                marginBottom: '12px',
                                lineHeight: 1.4
                              }}>
                                <strong style={{ color: 'var(--forest-green)' }}>Details:</strong>{' '}
                                {isGovernedProduct
                                  ? agentActionData.reasonText
                                  : prod.isMerchantProduct
                                    ? `Published by ${prod.partner}. The merchant-reported stock is ${prod.stock}; shared governance checks the order before it is recorded.`
                                    : `Catalog source: ${prod.source}. Confirm seller and stock during the governed order step.`}
                              </div>

                              {/* Buyer-Merchant Conflict & Governance Callout */}
                              {!isGovernedProduct && isOverCap && (
                                <div style={{
                                  backgroundColor: '#FEF2F2',
                                  border: '1px solid #FECACA',
                                  borderRadius: '8px',
                                  padding: '8px 10px',
                                  fontSize: '11.5px',
                                  color: '#991B1B',
                                  marginBottom: '12px',
                                  lineHeight: 1.4
                                }}>
                                  <strong>Rule estimate:</strong> Listed price is ₹{(prod.price - monthlyCap).toLocaleString('en-IN')} above your monthly cap. No order was placed.
                                </div>
                              )}
                              {!isGovernedProduct && isOverThresh && (
                                <div style={{
                                  backgroundColor: '#FFFBEB',
                                  border: '1px solid #FDE68A',
                                  borderRadius: '8px',
                                  padding: '8px 10px',
                                  fontSize: '11.5px',
                                  color: '#92400E',
                                  marginBottom: '12px',
                                  lineHeight: 1.4
                                }}>
                                  <strong>Rule estimate:</strong> Price is above your ₹{approvalThreshold.toLocaleString('en-IN')} automatic threshold. Governance approval is only checked if you ask to order.
                                </div>
                              )}
                            </div>

                            {/* Price & Action Row */}
                            <div>
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: '12px',
                                paddingTop: '8px',
                                borderTop: '1px solid var(--border-cream-subtle)'
                              }}>
                                <div>
                                  <div style={{ fontSize: '10.5px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>Listed price</div>
                                  <div style={{ fontSize: '18px', fontWeight: 700, color: isOverCap ? '#B91C1C' : 'var(--ink)' }}>
                                    ₹{prod.price.toLocaleString('en-IN')}
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--ink-secondary)' }}>
                                  <Truck size={14} color="var(--forest-green)" />
                                  <span>{prod.estimatedDelivery || (prod.shippingCharge != null ? `Shipping ₹${Number(prod.shippingCharge).toLocaleString('en-IN')}` : 'Delivery details unverified')}</span>
                                </div>
                              </div>

                              {prod.vendor_offers?.length > 0 && <div style={{ marginBottom: '12px', fontSize: '12px', color: 'var(--ink-secondary)' }}>
                                <strong>{prod.vendor_offers.length} seller offers</strong>
                                {prod.vendor_offers.slice(0, 3).map((offer) => <div key={offer.vendor_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                                  <span>{offer.store_name} · {offer.locality}<small style={{ display: 'block', color: 'var(--ink-muted)' }}>
                                    {offer.shipping_charge_paise != null ? `Shipping ₹${(offer.shipping_charge_paise / 100).toLocaleString('en-IN')}` : 'Shipping unlisted'}
                                    {offer.estimated_delivery_days ? ` · ${offer.estimated_delivery_days} day delivery` : ''}
                                    {offer.reliability_score != null ? ` · ${Math.round(offer.reliability_score * 100)}% seller reliability` : ''}
                                  </small></span><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><strong>\u20b9{(offer.price_paise / 100).toLocaleString('en-IN')}</strong><Button variant="secondary" size="sm" onClick={() => handleOrderProductCard({ ...prod, price: offer.price_paise / 100, partner: offer.store_name, preferredVendorId: offer.vendor_id })}>Choose</Button></div>
                                </div>)}
                              </div>}

                              {/* Distinguish recommendation from purchase authorization */}
                              {isGovernedProduct ? (
                                <div role="status" style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                                  {governedStatusLabel}
                                </div>
                              ) : prod.isMerchantProduct ? (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={() => handleOrderProductCard(prod)}
                                  icon={<ShoppingBag size={14} />}
                                  iconPosition="right"
                                  style={{
                                    width: '100%',
                                    backgroundColor: isOverCap ? '#B91C1C' : isOverThresh ? '#B45309' : undefined,
                                    borderRadius: 'var(--radius-pill)',
                                    padding: '10px'
                                  }}
                                >
                                  Review with Aria
                                </Button>
                              ) : (
                                <div role="status" style={{ fontSize: '12px', color: 'var(--ink-secondary)' }}>
                                  No in-stock merchant listing is available to order.
                                </div>
                              )}
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {!agentExecuting && agentActionData && !agentActionData.isExplicitBuy && agentActionData.matchedProducts.length === 0 && (
                <div style={{ margin: '8px 0 18px 48px', padding: '22px', background: '#FFFFFF', border: '1px solid var(--border-cream)', borderRadius: '16px', color: 'var(--ink-secondary)' }}>
                  <strong style={{ color: 'var(--forest-green)' }}>No relevant products found</strong>
                  <div style={{ marginTop: '5px' }}>Try a product name, brand, category, or a key specification.</div>
                </div>
              )}

              {/* Follow-up Suggestion Chips */}
              {!agentExecuting && (
                <div style={{ paddingLeft: '48px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {followUpChips.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => runAgentWorkflow(chip)}
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid var(--border-cream)',
                        borderRadius: 'var(--radius-pill)',
                        padding: '6px 12px',
                        fontSize: '12.5px',
                        fontWeight: 500,
                        color: 'var(--ink)',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-warm-sm)',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--bg-cream-subtle)';
                        e.currentTarget.style.borderColor = 'var(--forest-green-border)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#FFFFFF';
                        e.currentTarget.style.borderColor = 'var(--border-cream)';
                      }}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Copilot Pinned Input Composer at bottom of chat */}
            <form onSubmit={handleSubmit} style={{
              padding: '12px 24px',
              backgroundColor: '#FFFFFF',
              borderTop: '1px solid var(--border-cream)'
            }}>
              <div className="aria-composer" style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#F8F9FA',
                borderRadius: '100px',
                padding: '8px 16px',
                border: '1px solid var(--border-cream)',
                gap: '10px'
              }}>
                <button
                  type="button"
                  onClick={() => setVoiceModalOpen(true)}
                  style={{ background: 'none', border: 'none', color: 'var(--forest-green)', cursor: 'pointer', display: 'flex' }}
                  title="Add visual attachment"
                >
                  <Plus size={18} />
                </button>
                <input
                  type="text"
                  placeholder="Message Aria or refine query (e.g. compare with Lenovo or show specs)..."
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    fontSize: '14.5px',
                    backgroundColor: 'transparent',
                    color: 'var(--ink)'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setVoiceModalOpen(true)}
                  style={{
                    background: voiceModalOpen ? 'var(--forest-green-light)' : 'none',
                    border: 'none',
                    color: voiceModalOpen ? 'var(--forest-green)' : 'var(--ink-muted)',
                    borderRadius: '50%',
                    padding: '6px',
                    cursor: 'pointer',
                    display: 'flex'
                  }}
                  title="Voice search"
                >
                  <Mic size={18} />
                </button>
                <button
                  type="submit"
                  style={{
                    backgroundColor: 'var(--forest-green)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  <ArrowRight size={14} />
                </button>
              </div>
            </form>

            {/* Conversation Panel Footer Controls */}
            <div style={{
              padding: '12px 24px',
              backgroundColor: '#FFFFFF',
              borderTop: '1px solid var(--border-cream)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: 'var(--ink-muted)'
            }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Lock size={12} color="var(--forest-green)" />
                <span>Deterministic Cap: ₹{monthlyCap.toLocaleString('en-IN')} · Auto-Approval Threshold: ₹{approvalThreshold.toLocaleString('en-IN')}</span>
              </span>
              <button
                onClick={() => setChatOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--forest-green)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                Close conversation ▲
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ─── Browser speech recognition modal ─── */}
      {voiceModalOpen && (
        <VoiceModal
          isOpen={voiceModalOpen}
          onClose={() => setVoiceModalOpen(false)}
          onTranscriptComplete={(spokenQuery) => {
            setPromptInput(spokenQuery);
            runAgentWorkflow(spokenQuery);
          }}
        />
      )}

      {/* ─── Product Detail Drawer/Modal ─── */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        currentUser={currentUser}
        currentLocation={currentLocation}
        onShowToast={onShowToast}
        onNavigateToScreen={(screen) => {
          if (screen === 'chat' && selectedProduct) {
            runAgentWorkflow(`Find ${selectedProduct.name}`);
          } else {
            onNavigateToScreen?.(screen);
          }
        }}
      />
    </div>
  );
}
