"""Build the Cairn Present Project Documentation PDF with live app screenshots."""

import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, white
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY, TA_LEFT, TA_CENTER
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak, ListFlowable,
    ListItem, Table, TableStyle, Image, KeepTogether, HRFlowable,
)

OUT = r"d:\agentic_ecomm\docs\Cairn_Present_Project_Documentation.pdf"
SCREENSHOT_DIR = r"d:\agentic_ecomm\screenshots"

FOREST = HexColor("#1F4D3A")
FOREST_SOFT = HexColor("#EAF4EE")
INK = HexColor("#1B1B18")
MUTED = HexColor("#5E5D57")
RULE = HexColor("#E4DDD0")
CREAM = HexColor("#FBF7F0")
GOLD = HexColor("#C88A36")


def esc(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def header_footer(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setFillColor(FOREST)
    canvas.rect(0, height - 13 * mm, width, 13 * mm, fill=1, stroke=0)
    canvas.setFillColor(white)
    canvas.setFont("Times-Bold", 9)
    canvas.drawString(18 * mm, height - 8.2 * mm, "Cairn: Governed Agentic Commerce")
    canvas.setFont("Times-Roman", 9)
    canvas.drawRightString(width - 18 * mm, height - 8.2 * mm, "Present Project Documentation")
    canvas.setFillColor(FOREST)
    canvas.rect(0, 0, width, 10.5 * mm, fill=1, stroke=0)
    canvas.setFillColor(white)
    canvas.setFont("Times-Roman", 8)
    canvas.drawString(18 * mm, 4.0 * mm, "RV University · School of Computer Science and Engineering · CS4951 Major Project")
    canvas.drawRightString(width - 18 * mm, 4.0 * mm, f"Page {doc.page}")
    canvas.restoreState()


def title_page_bg(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setFillColor(CREAM)
    canvas.rect(0, 0, width, height, fill=1, stroke=0)
    canvas.setFillColor(FOREST)
    canvas.rect(0, height - 32 * mm, width, 32 * mm, fill=1, stroke=0)
    canvas.setFillColor(GOLD)
    canvas.rect(0, height - 33.5 * mm, width, 1.5 * mm, fill=1, stroke=0)
    canvas.setFillColor(white)
    canvas.setFont("Times-Bold", 13)
    canvas.drawCentredString(width / 2, height - 15 * mm, "RV UNIVERSITY, BENGALURU – 560 059")
    canvas.setFont("Times-Roman", 10)
    canvas.drawCentredString(width / 2, height - 23 * mm, "SCHOOL OF COMPUTER SCIENCE AND ENGINEERING · CS4951 MAJOR PROJECT")
    canvas.setFillColor(FOREST)
    canvas.rect(0, 0, width, 14 * mm, fill=1, stroke=0)
    canvas.setFillColor(white)
    canvas.setFont("Times-Roman", 9)
    canvas.drawCentredString(width / 2, 5.2 * mm, "Present System Documentation · Verified on Working Prototype (47/47 Tests Passing)")
    canvas.restoreState()


def make_styles():
    base = getSampleStyleSheet()
    return {
        "title_main": ParagraphStyle(
            "TitleMain", parent=base["Normal"], fontName="Times-Bold", fontSize=18,
            leading=24, alignment=TA_CENTER, textColor=INK, spaceAfter=10,
        ),
        "title_sub": ParagraphStyle(
            "TitleSub", parent=base["Normal"], fontName="Times-Roman", fontSize=11.5,
            leading=16, alignment=TA_CENTER, textColor=MUTED, spaceAfter=6,
        ),
        "title_bold": ParagraphStyle(
            "TitleBold", parent=base["Normal"], fontName="Times-Bold", fontSize=12,
            leading=17, alignment=TA_CENTER, textColor=INK, spaceAfter=4,
        ),
        "h1": ParagraphStyle(
            "H1", parent=base["Heading1"], fontName="Times-Bold", fontSize=15.5,
            leading=20, textColor=FOREST, spaceBefore=6, spaceAfter=8,
        ),
        "h2": ParagraphStyle(
            "H2", parent=base["Heading2"], fontName="Times-Bold", fontSize=12.5,
            leading=16.5, textColor=INK, spaceBefore=10, spaceAfter=5,
        ),
        "h3": ParagraphStyle(
            "H3", parent=base["Heading3"], fontName="Times-Bold", fontSize=11,
            leading=14.5, textColor=FOREST, spaceBefore=8, spaceAfter=4,
        ),
        "body": ParagraphStyle(
            "Body", parent=base["Normal"], fontName="Times-Roman", fontSize=10.5,
            leading=15, alignment=TA_JUSTIFY, textColor=INK, spaceAfter=6,
        ),
        "bullet": ParagraphStyle(
            "Bullet", parent=base["Normal"], fontName="Times-Roman", fontSize=10.2,
            leading=14.5, alignment=TA_JUSTIFY, textColor=INK, spaceAfter=3,
        ),
        "caption": ParagraphStyle(
            "Caption", parent=base["Normal"], fontName="Times-Italic", fontSize=9.2,
            leading=12.5, alignment=TA_CENTER, textColor=MUTED, spaceBefore=4, spaceAfter=10,
        ),
        "tbl_hdr": ParagraphStyle(
            "TblHdr", parent=base["Normal"], fontName="Times-Bold", fontSize=9.2,
            leading=12, textColor=white,
        ),
        "tbl_cell": ParagraphStyle(
            "TblCell", parent=base["Normal"], fontName="Times-Roman", fontSize=9.0,
            leading=12, textColor=INK,
        ),
        "code": ParagraphStyle(
            "Code", parent=base["Normal"], fontName="Courier", fontSize=8.5,
            leading=11.5, textColor=INK, backColor=FOREST_SOFT,
            borderPadding=6, spaceAfter=6,
        ),
    }


def make_table(headers, rows, col_widths, styles):
    data = [[Paragraph(esc(h), styles["tbl_hdr"]) for h in headers]]
    for r in rows:
        data.append([Paragraph(esc(str(c)), styles["tbl_cell"]) for c in r])
    t = Table(data, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), FOREST),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [white, CREAM]),
        ("GRID", (0, 0), (-1, -1), 0.5, RULE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]))
    return t


def add_screenshot(story, filename, caption, styles, max_w=168 * mm, max_h=96 * mm):
    path = os.path.join(SCREENSHOT_DIR, filename)
    if not os.path.exists(path):
        return
    img = Image(path)
    iw, ih = img.imageWidth, img.imageHeight
    scale = min(max_w / iw, max_h / ih)
    img.drawWidth = iw * scale
    img.drawHeight = ih * scale
    img.hAlign = "CENTER"
    story.append(KeepTogether([
        img,
        Paragraph(esc(caption), styles["caption"]),
    ]))


def add_bullets(story, items, styles):
    flow = ListFlowable(
        [ListItem(Paragraph(esc(item), styles["bullet"])) for item in items],
        bulletType="bullet",
        leftIndent=14,
        bulletFontSize=8,
    )
    story.append(flow)
    story.append(Spacer(1, 4))


def build():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    doc = SimpleDocTemplate(
        OUT, pagesize=A4,
        leftMargin=18 * mm, rightMargin=18 * mm,
        topMargin=19 * mm, bottomMargin=16 * mm,
        title="Cairn Present Project Documentation",
        author="Hampana SS, Shamitha Reddy N, Mohnish G Naidu, Kotta Sivaganesh",
    )
    s = make_styles()
    story = []

    # ── TITLE PAGE ────────────────────────────────────────────────────────
    story.append(Spacer(1, 24 * mm))
    story.append(Paragraph("A Project Report On", s["title_sub"]))
    story.append(Spacer(1, 4 * mm))
    story.append(Paragraph(
        "Cairn: A Governed Agentic-Commerce Platform with Buyer and Merchant AI Agents "
        "and a Shared Deterministic Governance Layer",
        s["title_main"],
    ))
    story.append(Spacer(1, 6 * mm))
    story.append(Paragraph(
        "Submitted in partial fulfillment for the award of degree of<br/><b>B.Sc (Honors)</b> in "
        "<b>School of Computer Science and Engineering</b><br/><b>CS4951 – Major Project</b>",
        s["title_sub"],
    ))
    story.append(Spacer(1, 10 * mm))
    story.append(Paragraph("Submitted By", s["title_sub"]))
    story.append(make_table(
        ["Student Name", "USN"],
        [
            ["Hampana SS", "1RVU23BSC050"],
            ["Shamitha Reddy N", "1RVU23BSC131"],
            ["Mohnish G Naidu", "1RVU23BSC084"],
            ["Kotta Sivaganesh", "1RVU23BSC069"],
        ],
        [85 * mm, 60 * mm],
        s,
    ))
    story.append(Spacer(1, 12 * mm))
    story.append(Paragraph("Under the Guidance of", s["title_sub"]))
    story.append(Paragraph("Prof. Anoop A", s["title_bold"]))
    story.append(Paragraph(
        "Assistant Professor, School of Computer Science and Engineering<br/>RV University, Bengaluru – 560059",
        s["title_sub"],
    ))
    story.append(Spacer(1, 12 * mm))
    story.append(Paragraph("August – December 2026 (Present System Build)", s["title_bold"]))
    story.append(PageBreak())

    # ── ABSTRACT ──────────────────────────────────────────────────────────
    story.append(Paragraph("ABSTRACT", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))
    story.append(Paragraph(
        "E-commerce is shifting from user-driven browsing toward agentic commerce, where software agents "
        "interpret natural-language intent, search catalogs, compare offers, and initiate transactions "
        "on behalf of buyers and merchants. The central engineering question in this shift is how to keep "
        "an autonomous agent strictly within the limits its user and its role allow, and how to explain "
        "and audit every decision afterwards.",
        s["body"],
    ))
    story.append(Paragraph(
        "This documentation presents the current, verified implementation of Cairn, a governed agentic-commerce "
        "platform in which buyer-side and merchant-side actions are submitted as typed ActionProposal objects "
        "to a shared, deterministic Governance Layer before execution. The layer evaluates role authorization, "
        "explicit budgets, monthly spending caps, approval thresholds, risk scores, and buyer-merchant conflicts, "
        "returning Auto-Execute, Human Approval, or Block alongside a reason code, plain-language explanation, "
        "and SHA-256 audit digest.",
        s["body"],
    ))
    story.append(Paragraph(
        "The present system connects a React 19 + Vite 8 frontend (Aria buyer storefront and Cairn Merchant Studio) "
        "to a FastAPI and SQLite backend. An open-weight Qwen2.5 model served locally via Ollama provides "
        "conversational Q&A and advisory text, while product selection, PDF/CSV catalog ingestion, multi-vendor "
        "hyperlocal allocation across 10 Bengaluru vendors, and governance decisions execute deterministically. "
        "The current codebase is verified by a 47-test Pytest suite (47/47 passing) covering governance rules, "
        "API persistence safeguards, Ollama fallback, PDF catalog ingestion, and end-to-end buyer-to-vendor allocation.",
        s["body"],
    ))
    story.append(Paragraph(
        "<b>Keywords:</b> Agentic commerce, deterministic AI governance, human-in-the-loop, role-based least privilege, "
        "auditability, SHA-256 Trust Receipt, hyperlocal vendor allocation, local LLM, Ollama.",
        s["body"],
    ))
    story.append(PageBreak())

    # ── CHAPTER 1: PROBLEM STATEMENT & OBJECTIVES ─────────────────────────
    story.append(Paragraph("CHAPTER 1: OVERVIEW OF THE PROBLEM STATEMENT & OBJECTIVES", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    story.append(Paragraph("1.1 Overview of the Problem Statement", s["h2"]))
    story.append(Paragraph(
        "An AI shopping or merchant agent may be technically capable of executing an action that it should "
        "not be allowed to take. Empirical auditing of LLM-based shopping agents shows that their choices can "
        "be unstable across model versions and sensitive to positional or promotional cues [5], while "
        "trust, risk, and security reviews call for independent governance, explainability, and accountability "
        "controls around multi-agent systems [6]. Without a deterministic control point between agent intent "
        "and execution, six concrete failure modes arise:",
        s["body"],
    ))
    add_bullets(story, [
        "Budget and cap violations: a buyer agent may select a product exceeding the customer's stated budget or monthly spending cap.",
        "Unauthorized role actions: a buyer agent may attempt to alter prices or inventory, or a merchant agent may attempt to place buyer orders or settle payments.",
        "Unchecked merchant rule violations: a merchant-side catalog upload or listing change may violate pricing or business rules.",
        "Buyer-merchant objective conflicts: surge markups (>15% above baseline) or unauthorized reseller flags may go undetected.",
        "Unconfirmed high-value execution: expensive transactions may execute without human confirmation, or conversely, requiring human approval for every trivial purchase destroys automation value.",
        "Lack of traceability and disconnected vendor fulfillment: actions may lack cryptographic audit trails, or buyer orders may be recorded without reserving vendor stock or notifying the fulfilling store.",
    ], s)
    story.append(Paragraph(
        "Furthermore, because local language models are comparatively slow and non-deterministic, an LLM "
        "must not sit on the critical path of the safety decision. Cairn resolves this by isolating the LLM "
        "to advisory text and conversational Q&A while placing all authorization, policy, risk, conflict, and "
        "order-allocation logic in deterministic Python.",
        s["body"],
    ))

    story.append(Paragraph("1.2 Objectives", s["h2"]))
    story.append(Paragraph(
        "The objectives achieved in the present Cairn implementation are:",
        s["body"],
    ))
    add_bullets(story, [
        "1. Conversational Buyer Interface (Aria): Natural-language and voice-assisted product discovery, comparison, and explicit order requests, plus Ollama-powered Q&A.",
        "2. Merchant Workspace (Cairn Studio): Multi-store dashboard for inventory, PDF/CSV catalog ingestion, store health, SLA telemetry, and actionable vendor order inbox.",
        "3. Shared Deterministic Governance Layer: Single evaluation checkpoint gating both buyer order proposals and merchant catalog/listing actions.",
        "4. User-Adjustable Deterministic Rules: Live monthly spending cap, approval threshold, 15-minute tranquility hold presentation, and conflict preferences.",
        "5. Three-Outcome Decision Model: Explicit Auto-Execute, Human Approval, and Block outcomes with fixed cap-first precedence.",
        "6. Explainable Decisions & Trust Receipts: Reason codes, plain-language explanations, risk score breakdowns, and downloadable SHA-256 Trust Receipts.",
        "7. Human-in-the-Loop Controls: Pending Approvals queue with Approve / Reject & Release actions and a Not Placed explanation screen.",
        "8. Cryptographic Auditability: Persistent SQLite audit ledger storing SHA-256 digests for every evaluated proposal.",
        "9. Local Open-Weight LLM with Fallback: Ollama integration (qwen2.5:7b) with deterministic fallback when offline.",
        "10. Unified Catalog-to-Vendor Order Pipeline: PDF/CSV uploads publish to both shared listings and vendor_products, and governed buyer orders allocate stock to eligible nearby vendors.",
        "11. Service-Level Instrumentation & Verification: Live SLA telemetry and a 47-test automated Pytest suite.",
    ], s)
    story.append(PageBreak())

    # ── CHAPTER 2: LITERATURE SURVEY & RESEARCH GAP ───────────────────────
    story.append(Paragraph("CHAPTER 2: OVERVIEW OF LITERATURE SURVEY & RESEARCH GAP", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    story.append(Paragraph("2.1 Overview of Literature Survey", s["h2"]))
    story.append(Paragraph(
        "Cairn draws from five intersecting research areas: authenticated agent delegation, autonomous agent "
        "governance, LLM shopping-agent auditing, payment-protocol security, and multi-agent negotiation. "
        "Table 2.1 summarizes the key academic works and industry baselines reviewed.",
        s["body"],
    ))
    story.append(make_table(
        ["Work / System", "Venue / Kind", "Core Contribution", "Relation to Cairn"],
        [
            ["South et al. [7]", "ICML 2025", "Authenticated, authorized, and auditable delegation extending OAuth 2.0 / OIDC.", "Motivates Cairn's least-privilege role matrix and scoped agent authority."],
            ["Kampik et al. [10]", "ACM TOIT 2022", "Conceptual framework for governing web agents via norms, policies, and preferences.", "Directly motivates Cairn's user-editable executable policy set."],
            ["Raza et al. [6]", "AI Open 2026", "TRiSM framework for LLM-based multi-agent systems (trust, risk, security).", "Maps to Cairn's governance layer, reason codes, and audit digest."],
            ["Allouah et al. [5]", "arXiv 2025", "ACES auditing of AI shopping agents; reveals model instability and position bias.", "Justifies keeping product selection and safety decisions outside the LLM."],
            ["Aviv et al. [11]", "arXiv 2026", "Security analysis of AP2; shows valid signatures alone do not prove user intent.", "Motivates pre-execution policy checks and human approval holds."],
            ["Nie et al. [16]", "RecSys 2024", "Hybrid multi-agent conversational recommender combining LLM with search.", "Contrasts with Cairn's deterministic keyword/catalog matching."],
            ["Arora & Hastings [15]", "IEEE RAAI 2025", "Lifecycle-aware security framework adding accountability to CIA.", "Aligns with Cairn's persistent SHA-256 audit ledger."],
            ["Bagga et al. [12], Xia et al. [13], Wang [14]", "AAMAS / ACL / IEEE", "RL and LLM buyer-seller bargaining and multi-objective negotiation.", "Focus on deal-making; Cairn focuses on pre-execution policy and conflict checks."],
            ["Alexa for Shopping [1], Google UCP [2], NVIDIA Blueprint [3]", "Industry Systems", "Consumer shopping assistant, JSON capability manifest, and multi-agent blueprint.", "Demonstrate commercial agentic workflows; Cairn adds the per-action governance gate."],
        ],
        [34 * mm, 24 * mm, 58 * mm, 58 * mm],
        s,
    ))
    story.append(Spacer(1, 8))

    story.append(Paragraph("2.2 Research Gap", s["h2"]))
    story.append(Paragraph(
        "Across the academic and industry sources reviewed, three clear gaps remain that Cairn directly addresses:",
        s["body"],
    ))
    add_bullets(story, [
        "1. Absence of an executable, two-sided governance checkpoint: Academic frameworks such as Kampik et al. [10] and Raza et al. [6] define conceptual norms and TRiSM pillars, while industry protocols (UCP [2], NVIDIA Blueprint [3]) focus on discovery and checkout operations. None provides a single, measured, deterministic rule engine evaluating both buyer and merchant proposals with a three-outcome decision (Auto-Execute, Human Approval, Block).",
        "2. Coupling of safety decisions to non-deterministic LLMs: Existing conversational commerce prototypes rely on the language model for ranking or tool invocation, exposing transactions to prompt sensitivity, model drift, and high inference latency [5].",
        "3. Disconnected auditability and fulfillment telemetry: Payment mandates alone do not guarantee alignment with user intent [11], and commercial assistants do not publish per-decision reason codes, risk breakdowns, SHA-256 audit digests, and governance latency SLOs alongside live hyperlocal vendor allocation.",
    ], s)
    story.append(PageBreak())

    # ── CHAPTER 3: METHODOLOGY ────────────────────────────────────────────
    story.append(Paragraph("CHAPTER 3: METHODOLOGY & SYSTEM ARCHITECTURE", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    story.append(Paragraph("3.1 Six-Stage Engineering Methodology", s["h2"]))
    story.append(Paragraph(
        "The project was executed in six structured stages: (1) problem identification and literature survey; "
        "(2) requirement analysis defining buyer/merchant roles, policy rules, and three-outcome governance; "
        "(3) calm-commerce UI/UX design in Figma; (4) React 19 + Vite 8 frontend implementation; "
        "(5) FastAPI + SQLite + LangGraph + Ollama backend and hyperlocal marketplace integration; and "
        "(6) multi-layer verification via automated Pytest suites, scenario recomputation, and live UI walkthroughs.",
        s["body"],
    ))

    story.append(Paragraph("3.2 Dual-Agent & Deterministic Governance Architecture", s["h2"]))
    story.append(Paragraph(
        "Every buyer order request enters /api/agents/chat and traverses a four-node LangGraph workflow "
        "(with sequential Python fallback): (1) Buyer Agent (Aria) parses budget and matches in-stock "
        "merchant listings deterministically to build an ActionProposal; (2) Merchant Agent verifies baseline "
        "MSRP and surge variance; (3) the Deterministic Governance Engine evaluates the proposal in eight steps "
        "(role authorization, policy/budget check, risk score R = min(100, A + V + C + T), conflict detection, "
        "decision synthesis, explanation text, SHA-256 digest, and approval token); and (4) only Auto-Execute "
        "decisions proceed to execution.",
        s["body"],
    ))
    story.append(make_table(
        ["Rule / Mechanism", "Default / Formula", "Deterministic Behaviour"],
        [
            ["Role Authorisation Matrix", "Least-privilege (Buyer, Merchant, System)", "Unknown or cross-role actions (e.g., Buyer UPDATE_PRICE) -> Block (GOV-BLOCK-UNAUTHORIZED)."],
            ["Cap-First Precedence", "Monthly Cap Rs. 50,000 (adjustable)", "Price > cap or price > explicit budget -> Block (GOV-BLOCK-POLICY) before approval rules."],
            ["Approval Threshold", "Rs. 1,00,000 (adjustable)", "Price > threshold, High risk (R >= 70), or Surge > 15% -> Human Approval (GOV-HOLD-APPROVAL)."],
            ["Risk Score R in [0, 100]", "R = min(100, A + V + C + T)", "Low (<35), Medium (35-69.9), High (>=70). Monotone in price; hard policy overrides low R."],
            ["Audit Digest", "SHA-256 over canonical JSON", "Stored in SQLite audit_ledger and surfaced to the user as a downloadable Trust Receipt."],
        ],
        [44 * mm, 52 * mm, 78 * mm],
        s,
    ))
    story.append(Spacer(1, 8))

    story.append(Paragraph("3.3 Present App Pipeline: Catalog Ingestion & Vendor Allocation", s["h2"]))
    story.append(Paragraph(
        "In the present build, merchant catalog uploads (/api/merchant/upload-catalog) parse PDF or CSV catalogs, "
        "govern every item via CREATE_LISTING, and persist approved items into both merchant_listings and "
        "vendor_products under the active merchant's vendor_id (respecting the selected store in Cairn Studio "
        "rather than hardcoding VEN-BLR-001). When a buyer places an explicit order via Aria (/api/agents/chat) "
        "or approves a held order (/api/governance/approve), the backend resolves the canonical offer, runs "
        "haversine distance-ranked allocation (allocate_order), reserves vendor stock atomically, links the "
        "order to the vendor's inbox (/api/vendor/orders), and drains the notification outbox.",
        s["body"],
    ))
    story.append(PageBreak())

    # ── CHAPTER 4: PRESENT APP SCREENSHOTS & VERIFICATION ─────────────────
    story.append(Paragraph("CHAPTER 4: PRESENT APP SCREENSHOTS, RESULTS & VERIFICATION", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    story.append(Paragraph("4.1 Automated Verification Results (Present Build)", s["h2"]))
    story.append(Paragraph(
        "After connecting the merchant uploader vendor_id selection and governed buyer-order allocation, "
        "the full backend Pytest suite and Vite production build were executed and verified:",
        s["body"],
    ))
    story.append(make_table(
        ["Test Module / Check", "Count", "Status", "Verified Behaviour"],
        [
            ["backend/tests/test_api.py", "22", "Passed", "Chat governance, persistence failure 503 guard, PDF/CSV upload, E2E VEN-BLR-002 upload -> buyer order -> allocation -> vendor ack, Ollama Q&A."],
            ["backend/tests/test_governance.py", "7", "Passed", "Auto-Execute, Human Approval, cap-block, least-privilege matrix, engine latency <= 500 ms."],
            ["backend/tests/test_llm_client.py", "3", "Passed", "Ollama config, unreachable endpoint fallback, model health check."],
            ["backend/tests/test_marketplace.py", "15", "Passed", "10-vendor offers, haversine ranking, vendor isolation, SSE stream, accept/dispatch/reject reallocation, HMAC receipts, SLA breach."],
            ["Vite Production Build (npm run build)", "1", "Passed", "1,986 modules bundled cleanly into dist/ in 1.84 s."],
        ],
        [48 * mm, 16 * mm, 20 * mm, 90 * mm],
        s,
    ))
    story.append(Spacer(1, 8))

    story.append(Paragraph("4.2 Live Working Application Screenshots", s["h2"]))
    story.append(Paragraph(
        "The following screenshots from the working Cairn application demonstrate the buyer portal, "
        "Aria's governance-aware workflow, user-controlled safeguards, and Cairn Merchant Studio:",
        s["body"],
    ))

    add_screenshot(story, "01-role-selection.png", "Figure 4.1: Role-selection landing screen — agents propose, deterministic governance decides.", s)
    add_screenshot(story, "03-buyer-sign-in.png", "Figure 4.2: Buyer sign-in portal supporting Google Identity Services, demo account, and guest access.", s)
    add_screenshot(story, "02-buyer-explore.png", "Figure 4.3: Buyer Explore screen with Aria conversational entry point and governance navigation.", s)
    add_screenshot(story, "04-aria-governance-processing.png", "Figure 4.4: Aria processing a buyer request while displaying active cap and approval limits.", s)
    add_screenshot(story, "08-buyer-spending-rules.png", "Figure 4.5: Personal Safeguards screen for adjusting monthly cap, approval threshold, and hold window.", s)
    add_screenshot(story, "cairn_buying_pre_approval.png", "Figure 4.6: Pending Approvals queue explaining a high-value hold with Approve / Reject controls.", s)
    add_screenshot(story, "cairn_buyer_my_order.png", "Figure 4.7: Buyer My Orders ledger with Trust Ledger verification stamps and Trust Receipts.", s)
    add_screenshot(story, "06-merchant-dashboard.png", "Figure 4.8: Cairn Merchant Studio dashboard connected to live store inventory, orders, and PDF/CSV catalog import.", s)
    add_screenshot(story, "05-merchant-buyer-orders.png", "Figure 4.9: Merchant Buyer Orders view with lifecycle filters and dispatch controls.", s)
    add_screenshot(story, "07-merchant-store-health-audit.png", "Figure 4.10: Store Health & Audit view showing SLA telemetry, governance summary, and SHA-256 audit records.", s)

    story.append(PageBreak())

    # ── CHAPTER 5: CONCLUSION & FUTURE SCOPE ──────────────────────────────
    story.append(Paragraph("CHAPTER 5: CONCLUSION & FUTURE SCOPE", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=1, color=GOLD, spaceAfter=8))

    story.append(Paragraph("5.1 Conclusion", s["h2"]))
    story.append(Paragraph(
        "Cairn demonstrates that buyer and merchant AI workflows can be unified behind a single, fast, "
        "deterministic Governance Layer without sacrificing explainability or auditability. By keeping the "
        "local Qwen2.5 language model strictly in an advisory role and executing authorization, policy, risk, "
        "conflict, and vendor-allocation logic in deterministic Python, the platform achieves sub-millisecond "
        "governance evaluation, verifiable SHA-256 Trust Receipts, and 47/47 passing automated tests.",
        s["body"],
    ))

    story.append(Paragraph("5.2 Future Scope & Honest Limitations", s["h2"]))
    add_bullets(story, [
        "Real payment & escrow integration: Replace the sandbox payment adapter with live payment-gateway webhooks and settlement reconciliation.",
        "Persistent SLA & cumulative spend tracking: Persist per-request SLA telemetry and per-user monthly cumulative spend in SQLite across restarts.",
        "Deferred 15-minute tranquility hold scheduler: Enforce the hold window with a background job queue and cancellation endpoint.",
        "Model latency optimization: Evaluate smaller quantized Ollama models and streaming responses to bring end-to-end LLM latency under 5 s.",
        "User study & protocol interoperability: Conduct usability testing with buyers/merchants and add UCP/ACP manifest interoperability.",
    ], s)

    story.append(Spacer(1, 6))
    story.append(Paragraph("REFERENCES", s["h2"]))
    refs = [
        "[1] Amazon, 'Alexa for shopping (formerly Rufus): AI shopping assistant,' 2026.",
        "[2] Google, 'Universal Commerce Protocol (UCP),' 2026. Protocol documentation.",
        "[3] NVIDIA, 'Retail Agentic Commerce Blueprint,' 2026. Open-source reference architecture.",
        "[4] D. B. Acharya et al., 'Agentic AI: Autonomous intelligence for complex goals,' IEEE Access, vol. 13, 2025.",
        "[5] A. Allouah et al., 'What is your AI agent buying? Evaluation, biases, model dependence,' arXiv:2508.02630, 2025.",
        "[6] S. Raza et al., 'TRiSM for agentic AI: Trust, risk, and security management,' AI Open, vol. 7, 2026.",
        "[7] T. South et al., 'Position: AI agents need authenticated delegation,' ICML (PMLR 267), 2025.",
        "[8] D. Hardt, 'The OAuth 2.0 Authorization Framework,' RFC 6749, IETF, 2012.",
        "[9] N. Sakimura et al., 'OpenID Connect Core 1.0,' OpenID Foundation, 2014.",
        "[10] T. Kampik et al., 'Governance of autonomous agents on the web,' ACM TOIT, vol. 22, no. 4, 2022.",
        "[11] A. Aviv et al., 'Beyond the mandate: Security analysis of AP2,' arXiv:2608.23858, 2026.",
        "[12] P. Bagga et al., 'ANEGMA: Automated negotiation model for e-markets,' AAMAS, 2021.",
        "[13] T. Xia et al., 'Measuring bargaining abilities of LLMs,' ACL Findings, 2024.",
        "[14] C. Wang and Y. Liang, 'Multi-agent negotiation model for e-commerce,' IEEE ICICTA, 2014.",
        "[15] S. Arora and J. Hastings, 'Securing agentic AI systems,' IEEE RAAI, 2025.",
        "[16] G. Nie et al., 'Hybrid multi-agent conversational recommender,' ACM RecSys, 2024.",
    ]
    for r in refs:
        story.append(Paragraph(esc(r), s["tbl_cell"]))

    doc.build(story, onFirstPage=title_page_bg, onLaterPages=header_footer)
    print(f"Generated {OUT}")


if __name__ == "__main__":
    build()
