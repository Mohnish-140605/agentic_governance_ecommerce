"""Build the Cairn project documentation and jury-defense PDF."""

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, white, black
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY, TA_LEFT, TA_CENTER
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak, ListFlowable,
    ListItem, Table, TableStyle, KeepTogether, HRFlowable, CondPageBreak,
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

OUT = r"d:\agentic_ecomm\docs\Cairn_Project_Documentation_and_Jury_Defense.pdf"

FOREST = HexColor("#1F4D3A")
FOREST_SOFT = HexColor("#EAF4EE")
INK = HexColor("#1B1B18")
MUTED = HexColor("#5E5D57")
RULE = HexColor("#E4DDD0")
CREAM = HexColor("#FBF7F0")
AMBER = HexColor("#8A5A12")
AMBER_BG = HexColor("#FFF6E4")


def esc(text):
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def header_footer(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setFillColor(FOREST)
    canvas.rect(0, height - 14 * mm, width, 14 * mm, fill=1, stroke=0)
    canvas.setFillColor(white)
    canvas.setFont("Times-Bold", 9)
    canvas.drawString(18 * mm, height - 8.5 * mm, "Cairn")
    canvas.setFont("Times-Roman", 9)
    canvas.drawRightString(width - 18 * mm, height - 8.5 * mm, "Project documentation and jury defense")
    canvas.setFillColor(FOREST)
    canvas.rect(0, 0, width, 11 * mm, fill=1, stroke=0)
    canvas.setFillColor(white)
    canvas.setFont("Times-Roman", 8)
    canvas.drawString(18 * mm, 4.5 * mm, "Local prototype. Claims in this guide match the repository, not a production system.")
    canvas.drawRightString(width - 18 * mm, 4.5 * mm, f"{doc.page}")
    canvas.restoreState()


def cover_page(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setFillColor(CREAM)
    canvas.rect(0, 0, width, height, fill=1, stroke=0)
    canvas.setFillColor(FOREST)
    canvas.rect(0, height - 78 * mm, width, 78 * mm, fill=1, stroke=0)
    canvas.setFillColor(white)
    canvas.setFont("Times-Bold", 11)
    canvas.drawString(20 * mm, height - 22 * mm, "AGENTIC COMMERCE  ·  GOVERNANCE PROTOTYPE")
    canvas.setFont("Times-Bold", 28)
    canvas.drawString(20 * mm, height - 40 * mm, "Cairn")
    canvas.setFont("Times-Roman", 13)
    canvas.drawString(20 * mm, height - 52 * mm, "How the system works, and how to defend it")
    canvas.drawString(20 * mm, height - 60 * mm, "in a project viva")
    canvas.setFillColor(INK)
    canvas.setFont("Times-Roman", 12)
    y = height - 100 * mm
    lines = [
        "This guide explains the application that is in the repository.",
        "It also prepares answers a jury is likely to ask.",
        "",
        "The safe way to defend this project is to be precise:",
        "say what the code does, name the file, and state the limit",
        "before someone else uses that limit against you.",
        "",
        "Stack in the running code",
        "React 19 and Vite on the browser. FastAPI on the server.",
        "LangGraph when installed, otherwise the same Python steps.",
        "Ollama for optional language-model comments.",
        "SQLite file: backend/database/cairn.db",
        "",
        "Decision the project is built around",
        "Agents propose. A deterministic engine evaluates.",
        "A person approves when the rules require it.",
        "Only then may a tool run. The decision is written down.",
    ]
    for line in lines:
        canvas.drawString(20 * mm, y, line)
        y -= 6.2 * mm
    canvas.setFillColor(FOREST)
    canvas.rect(0, 0, width, 18 * mm, fill=1, stroke=0)
    canvas.setFillColor(white)
    canvas.setFont("Times-Roman", 9)
    canvas.drawString(20 * mm, 8 * mm, "Prepared from the Cairn repository for academic demonstration.")
    canvas.restoreState()


def styles():
    base = getSampleStyleSheet()
    s = {}
    s["h1"] = ParagraphStyle(
        "H1", fontName="Times-Bold", fontSize=16, leading=20,
        textColor=FOREST, spaceBefore=8, spaceAfter=8,
    )
    s["h2"] = ParagraphStyle(
        "H2", fontName="Times-Bold", fontSize=13, leading=16,
        textColor=FOREST, spaceBefore=12, spaceAfter=4,
    )
    s["h3"] = ParagraphStyle(
        "H3", fontName="Times-Bold", fontSize=11.5, leading=14,
        textColor=INK, spaceBefore=8, spaceAfter=3,
    )
    s["body"] = ParagraphStyle(
        "Body", fontName="Times-Roman", fontSize=10.5, leading=14.5,
        textColor=INK, alignment=TA_JUSTIFY, spaceAfter=6,
    )
    s["bullet"] = ParagraphStyle(
        "Bullet", fontName="Times-Roman", fontSize=10.5, leading=14,
        textColor=INK, leftIndent=4, spaceAfter=2,
    )
    s["q"] = ParagraphStyle(
        "Q", fontName="Times-Bold", fontSize=10.5, leading=14,
        textColor=FOREST, spaceBefore=8, spaceAfter=2,
    )
    s["a"] = ParagraphStyle(
        "A", fontName="Times-Roman", fontSize=10.5, leading=14.5,
        textColor=INK, alignment=TA_JUSTIFY, spaceAfter=2,
    )
    s["press"] = ParagraphStyle(
        "Press", fontName="Times-Italic", fontSize=10, leading=13.5,
        textColor=MUTED, alignment=TA_JUSTIFY, spaceAfter=4, leftIndent=6,
    )
    s["note"] = ParagraphStyle(
        "Note", fontName="Times-Roman", fontSize=10, leading=13.5,
        textColor=INK, alignment=TA_JUSTIFY,
    )
    s["small"] = ParagraphStyle(
        "Small", fontName="Times-Roman", fontSize=9, leading=12,
        textColor=MUTED, spaceAfter=4,
    )
    s["th"] = ParagraphStyle(
        "TH", fontName="Times-Bold", fontSize=8.5, leading=11, textColor=white,
    )
    s["td"] = ParagraphStyle(
        "TD", fontName="Times-Roman", fontSize=8.5, leading=11, textColor=INK,
    )
    s["cover_skip"] = base["Normal"]
    return s


S = styles()


def p(text, style="body"):
    return Paragraph(text, S[style])


def h1(text):
    return Paragraph(text, S["h1"])


def h2(text):
    return Paragraph(text, S["h2"])


def h3(text):
    return Paragraph(text, S["h3"])


def bullets(items):
    flow = []
    for item in items:
        flow.append(Paragraph("•  " + item, S["bullet"]))
    flow.append(Spacer(1, 4))
    return flow


def qa(question, answer, pressed=None):
    block = [Paragraph("Q. " + question, S["q"]), Paragraph(answer, S["a"])]
    if pressed:
        block.append(Paragraph("If they press: " + pressed, S["press"]))
    return KeepTogether(block)


def callout(text):
    data = [[Paragraph(text, S["note"])]]
    table = Table(data, colWidths=[174 * mm])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), AMBER_BG),
        ("BOX", (0, 0), (-1, -1), 0.6, HexColor("#E4C98A")),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return KeepTogether([Spacer(1, 4), table, Spacer(1, 8)])


def table(headers, rows, col_widths):
    head = [Paragraph(h, S["th"]) for h in headers]
    body = [[Paragraph(c, S["td"]) for c in row] for row in rows]
    t = Table([head] + body, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), FOREST),
        ("TEXTCOLOR", (0, 0), (-1, 0), white),
        ("BACKGROUND", (0, 1), (-1, -1), white),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [white, FOREST_SOFT]),
        ("GRID", (0, 0), (-1, -1), 0.3, RULE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    return t


def build():
    story = [PageBreak()]

    story.append(h1("How to defend this project"))
    story.append(p(
        "A jury is not asking you to recite the README. They are checking whether you understand "
        "the boundary of the system you built. The strongest defense of Cairn is a short claim, "
        "followed by the file that proves it, followed by the limit you already know."
    ))
    story.append(h2("The one-minute opening"))
    story.append(p(
        "Cairn is a shopping prototype in which a buyer agent and a merchant agent may propose "
        "an action, but they may not authorize it. A deterministic governance engine checks identity "
        "of the agent role, permission, budget, risk, and conflict. It returns one of three results: "
        "auto-execute, human approval, or block. The reason is stored in an audit ledger. "
        "The language model can explain or comment. It cannot approve a payment."
    ))
    story.append(h2("Rules for the room"))
    story.extend(bullets([
        "Answer the question that was asked. Then stop. Offer the file name if they want proof.",
        "Do not say the system has no gaps. Name the gap, say why the prototype still demonstrates the idea, and say what the next engineering step is.",
        "Do not say Amazon, Google, or NVIDIA have no governance. Say their controls are real, and that this project studies one shared pre-execution checkpoint for two agents.",
        "Do not say the LLM recommends a product and therefore the order is safe. The catalog match is keyword scoring in Python. The allow or block decision is also Python.",
        "Do not call the ten Bengaluru vendors real shops. They are synthetic rows seeded when the vendor table is empty.",
        "Do not call the payment flow a real charge. It is a sandbox adapter with a payments table.",
        "If you do not remember a line of code, say which module owns the behavior and offer to open it. Guessing a function name is worse than pausing.",
    ]))
    story.append(callout(
        "<b>Sentence to keep.</b> Agents propose. The governance engine decides. A person approves when the policy says so. The audit log records what was proposed, which rule fired, and what happened next."
    ))

    story.append(h1("1. What the project is"))
    story.append(h2("The problem"))
    story.append(p(
        "Shopping software is moving from a person clicking buttons to software that can search, "
        "compare, and place an order. Being able to place an order is not the same as being allowed "
        "to place it. A buyer agent can pick something over budget. A merchant agent can change a "
        "price. A high-value order may need a person. After the fact, someone must be able to see "
        "why the action ran."
    ))
    story.append(p(
        "Cairn puts a checkpoint between those agents and the commerce tools. The principle in the "
        "project documents is: agents propose, governance evaluates, a human approves when required, "
        "authorized tools execute, and everything important is audited."
    ))
    story.append(h2("Who uses it"))
    story.extend(bullets([
        "<b>Buyer.</b> Types or speaks a request, sees a recommendation, and either gets an automatic outcome, a hold that needs their OK, or a block with a reason. They can also see orders, rules, and a vendor offer when the marketplace path is used.",
        "<b>Merchant.</b> Publishes a listing or uploads a PDF catalog, sees store analytics screens, and works an order inbox: acknowledge, accept, prepare, reject, propose a different price, or dispatch with a carrier and tracking reference.",
        "<b>Examiner or developer.</b> Reads the audit ledger, SLA counters, and pytest suite to see that the decision was produced by rules rather than by a model saying yes.",
    ]))
    story.append(h2("What a user can actually do"))
    story.extend(bullets([
        "Ask Aria for a product. The home screen matches a local demo catalog plus merchant listings returned by the API.",
        "Send that request to the backend workflow. The server returns a governance decision and, when Ollama is up, a short model comment.",
        "Place an explicit order only when an in-stock merchant listing matched. Auto-execute creates an order with status placed. A hold creates status needs_ok. A block does not confirm an order.",
        "Adjust monthly cap and approval threshold. Those values feed the policy engine.",
        "Upload a PDF catalog. Each parsed product is evaluated and, if allowed, written into merchant listings.",
        "Allocate a marketplace order to a nearby synthetic vendor, then move that order through the merchant inbox.",
    ]))

    story.append(h1("2. Modules and how they interact"))
    story.append(p(
        "The browser never calls Ollama, DummyJSON, or the database. It calls this project's API. "
        "The API is the only door."
    ))
    story.append(table(
        ["Module", "Job", "Where"],
        [
            ["React UI", "Buyer explore, orders, rules, merchant hub, inbox", "src/"],
            ["API client", "fetch with timeout and correlation id", "src/services/api.js"],
            ["FastAPI app", "Routes, validation, audit write, responses", "backend/main.py"],
            ["Workflow", "Buyer, then merchant, then governance, then optional execute", "backend/agents/workflow.py"],
            ["Buyer agent", "Parse budget, score listings, build ActionProposal", "backend/agents/buyer_agent.py"],
            ["Merchant agent", "Compare price with a baseline and attach stock notes", "backend/agents/merchant_agent.py"],
            ["LLM client", "Optional comment from Ollama, with a fallback sentence", "backend/agents/llm_client.py"],
            ["Governance", "Permission, policy, risk, conflict, final decision", "backend/governance/engine.py"],
            ["Database", "Orders, listings, policies, audit ledger", "backend/models/database.py"],
            ["Marketplace", "Vendors, distance, allocation, notifications, SLA", "backend/marketplace/"],
            ["Product fetcher", "Merchant rows plus DummyJSON and DuckDuckGo", "backend/services/product_fetcher.py"],
        ],
        [38 * mm, 88 * mm, 48 * mm],
    ))
    story.append(Spacer(1, 6))
    story.append(p(
        "Example of a real call. Screen1_Home.jsx imports sendAgentChat from the API client. "
        "That function POSTs JSON to /api/agents/chat. handle_agent_chat in backend/main.py "
        "calls workflow.run. The buyer node calls BuyerAgent.search_and_propose, which reads "
        "db.get_listings(). The governance node calls GovernanceEngine.evaluate. If a decision "
        "and a proposal exist, the route calls db.log_audit_record. The JSON body goes back "
        "to the React panel."
    ))

    story.append(h1("3. Technologies and why they are here"))
    story.append(table(
        ["Technology", "Why it is used", "Where"],
        [
            ["Python", "Rules, agents, API, and tests", "backend/"],
            ["FastAPI", "Typed HTTP API between the browser and the engine", "backend/main.py"],
            ["Uvicorn", "Runs the API locally", "npm script backend"],
            ["Pydantic", "Action proposals and governance results are structured objects", "backend/models/schemas.py"],
            ["SQLAlchemy", "One engine for SQLite now, with a URL switch intended for Postgres later", "database.py, config.py"],
            ["SQLite", "A single file a jury machine can open without a database server", "backend/database/cairn.db"],
            ["LangGraph", "Stateful graph: buyer, merchant, governance, execute", "workflow.py, if import works"],
            ["LangChain packages", "Declared so the agent stack can be installed with the graph", "backend/requirements.txt"],
            ["Ollama", "Local open-weight model. Default model name llama3.2:1b", "llm_client.py, config.py"],
            ["React 19 and Vite", "The interface the team already built, with a dev proxy to port 8000", "src/, vite.config.js"],
            ["Lucide", "Icons", "React components"],
            ["httpx", "Server-side calls to DummyJSON", "product_fetcher.py"],
            ["pytest", "Governance, API, marketplace, and LLM-client tests", "backend/tests/"],
            ["slowapi, redis", "Listed for rate limiting and optional jobs. Not the core decision path", "requirements.txt"],
        ],
        [32 * mm, 90 * mm, 52 * mm],
    ))
    story.append(Spacer(1, 6))
    story.append(p(
        "The project documents also discuss Qwen, Gemma, Mistral, Streamlit, and PostgreSQL. "
        "Those are options in the design write-up. The code that runs today uses Ollama with "
        "the model name in config.py, a React interface, and SQLite. Say that distinction out loud. "
        "It shows you know the difference between the report and the build."
    ))
    story.append(p(
        "Google Identity Services code exists in GoogleAuthModal.jsx for a sign-in button. "
        "Marketplace identity is still a caller-supplied user id and a vendor header. "
        "Do not describe login as a completed authorization system."
    ))

    story.append(h1("4. Architecture"))
    story.append(p(
        "There are five runtime parts. The browser. The FastAPI process. The agent workflow. "
        "The SQLite file. Optional outside services: Ollama on localhost port 11434, DummyJSON, "
        "and DuckDuckGo instant answers."
    ))
    story.append(h2("How a request moves"))
    story.extend(bullets([
        "The buyer types in the Explore screen. Vite serves the page on port 5173.",
        "The page calls a relative URL such as /api/agents/chat. vite.config.js proxies /api to http://localhost:8000.",
        "FastAPI validates length, starts the workflow, and attaches a correlation id.",
        "The workflow asks the LLM client for a short thought. The buyer agent then selects a listing. The merchant agent annotates price and stock. The governance engine returns the decision.",
        "SQLite stores the audit row and, for an explicit allowed or held order, an orders row.",
        "The product fetcher may add extra public-catalog matches. Those are labelled as external results. They are not the same thing as a merchant upload.",
        "JSON returns to the browser. React renders the decision. Chat lines stay in component state unless an order or audit row was written.",
    ]))
    story.append(h2("Marketplace path, separate from the chat path"))
    story.append(p(
        "Vendor tables, haversine distance, service area, ranking, stock reservation, notifications, "
        "server-sent events, and SLA instances live under backend/marketplace/. The buyer can ask "
        "for nearby vendors and allocate an order. The merchant inbox calls /api/vendor/orders. "
        "This path is real code. It is also the path that currently does not pass through "
        "GovernanceEngine.evaluate. If a juror asks whether every purchase is governed, the honest "
        "answer is: the agent-chat order path is governed; the direct allocate route is not yet."
    ))

    story.append(h1("5. Workflow from input to output"))
    story.append(p("Take the sentence: Find me a quiet study laptop under 60,000 rupees."))
    story.extend(bullets([
        "<b>Browser, first.</b> Screen1_Home.jsx parses a budget from the text and filters MASTER_CATALOG together with products loaded from GET /api/listings. This gives an immediate on-screen match even before the server returns.",
        "<b>Browser, second.</b> sendAgentChat posts the query, a user id, and whether the words look like an explicit buy.",
        "<b>API.</b> handle_agent_chat rejects an empty query and a query longer than 2000 characters.",
        "<b>LLM.</b> llm_client.generate_agent_thought calls Ollama /api/generate with temperature 0.2 and a short predict limit. On timeout, HTTP error, or a missing model, it returns fallback text and fallback_used true. The workflow continues.",
        "<b>Buyer agent.</b> search_and_propose loads merchant listings, skips zero stock and inactive or blocked rows, and scores overlapping words in the name, specs, and category. With a parsed budget it prefers an in-budget match with the higher score.",
        "<b>Merchant agent.</b> verify_inventory_and_pricing looks up a small MSRP dictionary for older demo product ids. Unknown ids use the proposed price as the baseline, so the variance is zero. It returns stock_confirmed, surge variance, and a dispatch note.",
        "<b>Governance.</b> AuthorizationManager checks the role against the action. PolicyEngine compares price with the cap and the auto-execute threshold. RiskScorer produces a score and a level. ConflictDetector looks for ceiling and markup conflicts. Hard failures override the score: unauthorized and policy block win. Otherwise a high risk or a hold policy becomes human approval. Otherwise the result is auto-execute.",
        "<b>Database.</b> The audit ledger gets the proposal id, agent, action, price, decision, reason code, risk, conflict flag, hash, evidence JSON, and explanation. An explicit auto-execute or human-approval also inserts orders. If that insert fails, the API returns HTTP 503 and does not tell the user the order was confirmed.",
        "<b>Extra search.</b> product_fetcher also searches local listings and DummyJSON. Conversational questions such as why this one are not turned into a fake product.",
        "<b>Response.</b> The client receives workflow state, live products, latencies, and whether the governance and LLM timing targets were met on that call.",
    ]))

    story.append(h1("6. Database and storage"))
    story.append(p(
        "The database is SQLite. The connection string is built in backend/config.py as "
        "sqlite:/// plus the path backend/database/cairn.db, unless the environment variable "
        "DATABASE_URL is set. database.py creates the engine, turns on WAL, foreign keys, and "
        "a 30 second busy timeout. Marketplace code uses the same SessionLocal, so vendors and "
        "orders share one file."
    ))
    story.append(p(
        "There is no cloud bucket and no hosted database in the default run. JSON appears inside "
        "columns such as evidence_json. Uploaded PDF bytes are read in the request and parsed. "
        "The products become rows. The PDF file is not kept as a stored document. Chat transcripts "
        "are React state. They disappear on refresh unless an order or audit row was saved."
    ))
    story.append(h2("Tables and why they exist"))
    story.append(table(
        ["Table", "Permanent contents"],
        [
            ["orders", "Product, price, merchant, status, destination, hash, carrier, tracking"],
            ["audit_ledger", "Governed decision, evidence, explanation, risk, time"],
            ["user_policies", "Monthly cap, approval threshold, tranquility minutes, usage"],
            ["merchant_listings", "Name, merchant, price, stock, category, specs, vendor id, status"],
            ["vendors, vendor_products", "Synthetic Bengaluru stores and inventory"],
            ["vendor_allocations, inventory_reservations", "Which store was chosen and what stock was held"],
            ["notifications, outbox_events, order_status_history", "Inbox items and status changes"],
            ["sla_instances", "Acknowledgement and dispatch deadlines"],
            ["price_proposals", "A vendor offer to change the price"],
            ["payments", "Sandbox create, confirm, and refund rows"],
        ],
        [62 * mm, 112 * mm],
    ))
    story.append(Spacer(1, 6))
    story.append(p(
        "PostgreSQL is a configuration comment, not a finished migration. Some statements use "
        "SQLite syntax such as INSERT OR REPLACE and AUTOINCREMENT. If asked whether you can "
        "switch databases with zero code changes, say the URL can select another engine, but "
        "the SQL is not yet dialect-clean. That is written in PROJECT_PROGRESS.md."
    ))

    story.append(h1("7. Agents, model, and endpoints"))
    story.append(h2("What kind of AI this is"))
    story.append(p(
        "This is a small multi-agent workflow with a non-agent checkpoint. BuyerAgent and "
        "MerchantAgent are Python classes in this repository. They are not separate commercial "
        "products. workflow.py tries to import LangGraph and compile a StateGraph. If the import "
        "fails, run() executes the same nodes in order. CrewAI is not used."
    ))
    story.append(p(
        "The model does not select the winning product and does not return the governance enum. "
        "Product choice is word overlap plus budget. The enum is if-statements in GovernanceEngine. "
        "The model adds a comment. Default settings are OLLAMA_BASE_URL http://localhost:11434 "
        "and OLLAMA_MODEL llama3.2:1b, with a timeout around four seconds unless the environment "
        "overrides it. The design document preferred larger open models such as Qwen. The running "
        "default is a small local model so a laptop can answer. Say that if they ask why the model "
        "is small."
    ))
    story.append(h2("Endpoints the frontend uses"))
    story.append(p(
        "All of these are declared in backend/main.py. The browser wrappers are in src/services/api.js."
    ))
    story.append(table(
        ["Endpoint", "Role"],
        [
            ["GET /api/health", "Process, database, and Ollama health"],
            ["POST /api/agents/chat", "Full workflow for a buyer utterance"],
            ["GET /api/products/search", "Local listings plus public catalog search"],
            ["GET /api/products/category/{slug}", "DummyJSON category browse"],
            ["POST /api/governance/evaluate", "Run the engine on a supplied proposal"],
            ["POST /api/governance/approve", "Record a human approve or reject"],
            ["GET /api/governance/evaluation-summary", "Counts of recent decisions"],
            ["GET /api/audit/logs", "Recent audit ledger rows"],
            ["GET/POST /api/listings", "Read or publish merchant products"],
            ["POST /api/merchant/upload-catalog", "PDF catalog in, listings out"],
            ["POST /api/rules/update", "Change cap and threshold"],
            ["GET /api/orders, POST /api/orders/dispatch", "Buyer orders and a dispatch update"],
            ["GET /api/vendors, /nearby, /{id}", "Vendor directory and distance"],
            ["GET /api/products/{id}/offers", "Ranked offers for one product"],
            ["POST /api/orders/allocate", "Reserve stock and assign a vendor"],
            ["Vendor order routes", "Acknowledge, accept, prepare, reject, price, dispatch"],
            ["GET /api/notifications, GET /api/events", "Inbox and server-sent events"],
            ["SLA routes", "Metrics, instances, and a manual breach check"],
            ["Payment and receipt routes", "Sandbox pay, refund, HMAC receipt verify"],
            ["POST /api/voice/transcribe", "Voice input path on the server"],
        ],
        [78 * mm, 96 * mm],
    ))
    story.append(Spacer(1, 8))

    story.append(h1("8. Jury questions and answers"))
    story.append(p(
        "Speak the answer first. Use the pressed line only if they interrupt. Do not read the file path "
        "unless they ask where it lives."
    ))

    story.append(h2("Concept and novelty"))
    story.append(qa(
        "Explain the project in simple words.",
        "It is a shop where software can suggest what to buy, but a separate rules engine decides whether that suggestion is allowed. Shoppers and merchants are the two users. The result is automatic, needs a person, or is blocked, and the reason is saved.",
    ))
    story.append(qa(
        "What is new, if shopping agents already exist?",
        "The new part is not the chatbot. It is one checkpoint used by both a buyer agent and a merchant agent, with an explicit three-way decision, an explanation, and an audit row. Amazon, Google Universal Commerce Protocol, and the NVIDIA retail blueprint already have controls. We do not claim they have none. We study a shared pre-execution decision that those systems do not present as their main research object.",
        "If they ask for a citation, say the comparison is in the project document: Amazon shows a buyer-side shopping agent, Google UCP shows agent-to-merchant communication and accountability, NVIDIA shows several agents under merchant control. Our slice is the decision layer above those actions.",
    ))
    story.append(qa(
        "Why not approve every order with a human? That would be safer.",
        "Then it is no longer an agentic shop. It is a form. Low-risk actions that are authorized, inside budget, and inside the automatic limit can run. Medium risk waits. Unauthorized actions, budget breaches, and hard policy violations stop. That is the point of risk-based governance in the project document.",
    ))
    story.append(qa(
        "What problem does a blocked gaming laptop demonstrate?",
        "The buyer asked for something the policy will not allow. The engine returns block, explains the rule, and does not write a confirmed placed order. The user can see why. That is the difference between a chatbot that says sorry and a control that refuses the tool.",
    ))

    story.append(h2("The model and the agents"))
    story.append(qa(
        "Is the language model allowed to spend money?",
        "No. The model returns text. BuyerAgent builds a structured proposal from the catalog. GovernanceEngine returns the decision with ordinary Python conditions. If the model text says the purchase feels safe and the price is over the monthly cap, the decision is still block.",
        "Open backend/governance/engine.py and show the order of checks: authorization, policy, risk, conflict, then the if-ladder. Unauthorized and policy block are applied before the low-risk auto-execute branch.",
    ))
    story.append(qa(
        "Which framework did you use, and why not CrewAI?",
        "LangGraph, because the workflow is a fixed sequence with one branch after governance. The graph is buyer intent, merchant check, governance, and execution only when the decision is auto-execute. CrewAI and LlamaIndex were alternatives in the design note. We implemented one framework, which the design note itself recommends.",
        "If LangGraph is not installed, workflow.py sets LANGGRAPH_AVAILABLE false and run() calls the same four functions in order. The demo does not depend on the import for correctness.",
    ))
    story.append(qa(
        "Your SLA document names Qwen and Gemma. Why is the code on llama3.2:1b?",
        "The SLA document is a candidate list. config.py sets the model that this laptop is expected to run locally through Ollama. The client reads OLLAMA_MODEL, so a larger installed model can be selected without changing the agent code. We did not claim a 27-billion-parameter model is what the demo calls.",
    ))
    story.append(qa(
        "What if Ollama is switched off during the viva?",
        "The chat route still runs. llm_client.py catches the connection failure and returns a fixed sentence that inference was unavailable and that catalog and governance checks remain active. The proposal and the decision still come from Python. Tests in test_llm_client.py cover the fallback.",
    ))
    story.append(qa(
        "How does the buyer agent recommend a product? Is it machine learning?",
        "It is not a trained recommender. It tokenizes the query, drops stop words, and scores overlap with the product name, specifications, and category. Stock must be positive. If the sentence contains a budget, in-budget items are preferred. The code is BuyerAgent.search_and_propose.",
        "If they call that too simple, agree that it is a lexical ranker, and say the research claim is the checkpoint around the proposal, not a new ranking model. A learned ranker would still have to emit the same ActionProposal.",
    ))
    story.append(qa(
        "What does the merchant agent actually decide?",
        "On the chat path it does not decide. It annotates the proposal: a baseline price for a few known demo ids, a percentage variance, and a stock flag. It cannot place the buyer's order. The permission map in authorization.py sets PROPOSE_ORDER false for the merchant role and UPDATE_PRICE false for the buyer role.",
    ))
    story.append(qa(
        "Can the buyer agent change a price or create a promotion?",
        "The permission map says no. test_governance.py includes test_least_privilege_unauthorized_action and test_buyer_cannot_create_merchant_listing. A failed permission check becomes BLOCK with a reason code, even if a numeric risk score would have looked low.",
    ))

    story.append(h2("Governance, audit, and SLA"))
    story.append(qa(
        "Walk through one decision with numbers.",
        "Suppose the catalog price is 42,500 rupees, the buyer's budget is 50,000, and the automatic limit is 10,000. The agent is allowed to propose an order. The price is inside the budget and above the automatic limit. Policy returns human approval. The order is not executed until a person approves. If the price were 65,000 against a 50,000 budget, the same function returns block.",
    ))
    story.append(qa(
        "What is stored so you can defend a decision later?",
        "audit_ledger stores proposal id, agent id, role, action, price, decision, reason code, risk score, conflict flag, a hash, the evidence JSON, the explanation string, and a timestamp. GET /api/audit/logs reads it back. That is the trace from proposal to decision.",
    ))
    story.append(qa(
        "What are the SLA numbers, and did you meet them?",
        "The internal targets in the SLA note are: most routine model calls within five seconds, most rule evaluations within 500 milliseconds, structured proposals valid after retry, every consequential action checked, and an audit row for those actions. The API records llm and governance latency on the chat route and reports sla_gov_met and sla_llm_met for that call. These are engineering targets for the prototype, not a contract with a model vendor.",
        "Do not say every route in the system meets the 100 percent check. The chat and evaluate routes do. POST /api/orders/allocate reserves stock without calling the governance engine. That exception is documented in PROJECT_PROGRESS.md.",
    ))
    story.append(qa(
        "What is the tranquility hold?",
        "When policy says human approval, the engine sets approval_required and a hold length taken from the rule's tranquility minutes. The order status stored for that case is needs_ok. Nothing in the confirmed placed path runs until approval is recorded. If they ask whether a background timer auto-buys after fifteen minutes in this build, do not invent a worker. Say the hold is represented on the decision and the order status, and a scheduler is not the thing that spends money.",
    ))

    story.append(h2("Data, merchants, and the buyer screen"))
    story.append(qa(
        "Where does product data come from?",
        "Three places, and they must not be mixed up. First, merchant_listings in SQLite, filled by POST /api/listings and by the PDF upload route. Second, a hardcoded demo catalog inside Screen1_Home.jsx so the screen can show examples. Third, live calls to DummyJSON and DuckDuckGo for extra search hits. Only the first is the merchant's own catalog.",
    ))
    story.append(qa(
        "I uploaded products on the merchant side. Why might the buyer not see them?",
        "The buyer screen loads GET /api/listings in a useEffect and merges those rows with the demo catalog. If the API on port 8000 is down, fetchListings fails quietly and only the demo catalog remains. Rows with no stock, or a status containing inactive or blocked, are filtered out. Uploaded rows also reuse one local photo, so they can look like the same product even when the names differ. The backend test test_uploaded_catalog_is_repeatable_and_searchable_by_buyers checks the API path, not the browser photo.",
        "The fix to describe, if they ask what you would change next, is: surface the API error on the buyer screen, show the listing name even when the image is a placeholder, and stop depending on the hardcoded catalog once listings exist.",
    ))
    story.append(qa(
        "Are the Bengaluru vendors real?",
        "No. marketplace/store.py seeds ten synthetic vendors when the vendor table is empty. PROJECT_PROGRESS.md marks them is_demo. They exist so distance, service area, and allocation can be demonstrated. They are not a scraped directory of real shops.",
    ))
    story.append(qa(
        "How does vendor allocation work?",
        "The engine filters vendors that can serve the area and have stock, ranks the remaining offers, and decrements stock when it reserves. Nearby lookup uses haversine distance in marketplace/geo.py. Tests cover a known distance, exclusion outside the service area, and the case where the nearest vendor is not chosen blindly.",
        "Ranking uses price as a score input. The progress note says price bounds are not yet a hard eligibility filter, and is_open is not fully enforced. Say that if they ask whether the ranker is finished.",
    ))
    story.append(qa(
        "Does the merchant inbox talk to the buyer order?",
        "Yes, on the marketplace lifecycle. Allocation notifies the vendor. The vendor can acknowledge, accept, prepare, reject, propose a price, or dispatch. Dispatch requires a carrier and a tracking reference. Rejection is supposed to release stock and try another vendor, excluding the one that rejected. The buyer order view and notifications read those changes. Tests cover accept and dispatch, price proposal, and reject then reallocate.",
        "Vendor identity is the header X-Cairn-Vendor-Id. That is enough to show two stores do not see each other's orders in the test. It is not authentication. A caller who knows another id could send it. That is why this is a prototype.",
    ))

    story.append(h2("Security, payments, and scope"))
    story.append(qa(
        "Is payment real?",
        "No. payments.py is a sandbox provider. It can create, confirm, and refund a row and update a payment status. Receipts are HMAC signed and can be verified. There is no card network, no webhook, and no settlement. Say sandbox in the first sentence so they do not think you hid a gateway.",
    ))
    story.append(qa(
        "How do you stop an agent from calling a tool the role does not have?",
        "The agent is not given a free tool list that includes payment. Consequential chat actions become an ActionProposal. AuthorizationManager has an explicit allow map. SETTLE_PAYMENT and INITIATE_REFUND are false for both the buyer agent and the merchant agent. The engine blocks before execution when the map says false.",
    ))
    story.append(qa(
        "Where are secrets?",
        "The browser bundle is only allowed to see variables prefixed with VITE_. The Ollama URL, database URL, and internal API key are read on the server from the environment in config.py. The default secret is a development placeholder and must be changed before any real deployment. We should not claim production key management is done.",
    ))
    story.append(qa(
        "What did you deliberately leave unfinished?",
        "Authenticated buyers and vendors. Putting allocation through the same governance engine. One database transaction around reserve, allocate, order, SLA, and notification. Validated GPS coordinates end to end. Durable events across more than one server process. PostgreSQL-compatible SQL. A learned recommender. Real payments. Those are the next steps in PROJECT_PROGRESS.md. Listing them is part of the defense, because a prototype that knows its boundary is more credible than one that pretends to be a marketplace.",
    ))

    story.append(h2("Testing and demo"))
    story.append(qa(
        "How do you know the rules work without clicking the UI?",
        "pytest covers three governance outcomes in test_governance.py: auto-execute, human approval, and spending-cap block, plus least privilege. test_api.py covers chat when no merchant stock matches, approval hold, explicit order persistence, and upload then search. test_marketplace.py covers distance, allocation, inbox separation, dispatch, price proposal, reallocation, sandbox payment, receipt verification, and SLA breach detection. test_llm_client.py checks that a dead Ollama process becomes a fallback rather than a crash.",
        "The progress note recorded a green run of 37 tests on 13 November 2026 against isolated SQLite files. If you have not run pytest on the morning of the viva, say the suite exists and offer to run it. Do not quote a pass count you have not just seen.",
    ))
    story.append(qa(
        "What will you show in five minutes?",
        "One, health shows the database and whether Ollama is up. Two, a cheap in-policy request that can auto-execute. Three, a request over the automatic limit that stops at needs OK. Four, a request over the monthly cap that blocks and writes an audit row. Five, a merchant listing created or uploaded, then the same name found by the buyer agent. If the network or Ollama fails, use the fallback and keep going. The decision does not need the model.",
    ))
    story.append(qa(
        "A juror says this is just a CRUD app with a prompt.",
        "The CRUD is the record of the decision, not the product. Remove the audit table and you still have screens. Remove the engine and the agent can talk itself into a purchase. The code under test is the permission map and the three-way decision. The interface is there so a person can see that decision. The interface is not the contribution.",
    ))
    story.append(qa(
        "A juror says an LLM-as-judge would be more intelligent.",
        "A second model can explain, and ours does, when Ollama is up. It should not be the authorization boundary. A judge model can be persuaded, can drift between versions, and cannot be unit-tested as a pure function of price, role, and cap. Our engine can. That is why governance is Python.",
    ))

    story.append(h2("Short answers when time is short"))
    story.append(table(
        ["They ask", "You say"],
        [
            ["Who decides?", "The governance engine, not the model."],
            ["Three outcomes?", "Auto-execute, human approval, block."],
            ["Where is the proof?", "audit_ledger, and GET /api/audit/logs."],
            ["Which database?", "SQLite file backend/database/cairn.db."],
            ["Which model?", "Ollama, default llama3.2:1b, fallback if it is down."],
            ["Which agent framework?", "LangGraph, with a plain Python fallback."],
            ["Is payment live?", "No. Sandbox rows only."],
            ["Are vendors real?", "No. Ten synthetic Bengaluru seeds."],
            ["Is ranking ML?", "No. Lexical score, then budget."],
            ["What is unfinished?", "Real identity, governed allocation, one transaction, durable events."],
        ],
        [48 * mm, 126 * mm],
    ))

    story.append(Spacer(1, 10))
    story.append(h1("9. What not to claim"))
    story.extend(bullets([
        "Do not claim a production marketplace, real KYC, or real merchant onboarding.",
        "Do not claim PostgreSQL is already verified.",
        "Do not claim every button on the React side is backed by a governed write. Some screens still carry demo copy and a local catalog.",
        "Do not claim chat history is durable.",
        "Do not claim the PDF upload stores the original file. It stores parsed products.",
        "Do not claim 100 percent of code paths call the governance engine. Say the consequential agent-chat path does, and name allocation as the exception.",
        "Do not invent accuracy percentages for the language model. The repository does not contain a benchmark report against Qwen, Gemma, and Mistral.",
    ]))
    story.append(callout(
        "<b>Close.</b> If the panel remembers one thing, it should be this: the agent can be wrong, and the system is designed so that a wrong suggestion still hits a rule the agent does not control. That rule is readable, testable, and written into the audit ledger."
    ))
    story.append(p(
        "Primary files if they ask you to open the laptop: backend/main.py, backend/agents/workflow.py, "
        "backend/agents/buyer_agent.py, backend/governance/engine.py, backend/governance/authorization.py, "
        "backend/models/database.py, backend/marketplace/allocation.py, src/services/api.js, "
        "src/screens/Screen1_Home.jsx, and PROJECT_PROGRESS.md.",
        "small",
    ))

    doc = SimpleDocTemplate(
        OUT,
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=20 * mm,
        bottomMargin=16 * mm,
        title="Cairn — Project documentation and jury defense",
        author="Cairn project",
    )
    doc.build(story, onFirstPage=cover_page, onLaterPages=header_footer)
    print(OUT)


if __name__ == "__main__":
    build()
