"""
Integration tests for FastAPI endpoints, verifying agents, governance, SLA, and audit endpoints.
"""

import pytest
import os
from pathlib import Path
from fastapi.testclient import TestClient

os.environ["DATABASE_URL"] = "sqlite://"

from backend.agents.buyer_agent import BuyerAgent
from backend.main import app, db
from backend.services.product_fetcher import product_fetcher
from backend.sla.telemetry import SLAMonitor

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "Cairn" in data["service"]
    assert data["llm"]["provider"] == "ollama"
    assert data["llm"]["model"]

def test_merchant_data_does_not_start_with_demo_records():
    assert client.get("/api/listings").json() == []
    assert client.get("/api/orders").json() == []

def test_agent_chat_without_merchant_listing_returns_no_product_proposal(monkeypatch):
    monkeypatch.setattr(db, "get_listings", lambda: [])
    response = client.post("/api/agents/chat", json={
        "query": "Find me a quiet study laptop under ₹30,000",
        "user_id": "usr_priya"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert data["workflow_state"]["proposal"] is None
    assert data["workflow_state"]["governance_result"] is None
    assert client.get("/api/orders?user_id=usr_priya").json() == []
    assert "telemetry" in data
    assert data["telemetry"]["gov_latency_ms"] == 0.0

def test_agent_chat_approval_hold(monkeypatch):
    monkeypatch.setattr(db, "get_listings", lambda: [{
        "id": "SKU-DELL-XPS",
        "name": "Dell XPS 13 Plus",
        "category": "Hardware",
        "price": 120000,
        "stock": 4,
        "status": "Verified & Active",
        "specs": "13-inch laptop"
    }])
    response = client.post("/api/agents/chat", json={
        "query": "I want to order the Dell XPS 13 Plus for ₹1,20,000",
        "user_id": "usr_explicit_approval",
        "explicit_order": True
    })
    assert response.status_code == 200
    data = response.json()
    gov = data["workflow_state"]["governance_result"]
    assert gov["decision"] in ["HUMAN_APPROVAL", "BLOCK"]
    assert len(gov["audit_hash"]) == 64
    proposal_id = data["workflow_state"]["proposal"]["proposal_id"]
    orders = client.get("/api/orders?user_id=usr_explicit_approval").json()
    if gov["decision"] == "HUMAN_APPROVAL":
        assert any(order["id"] == f"CRN-{proposal_id[-5:]}" for order in orders)
    else:
        assert orders == []

def test_explicit_order_requires_an_in_stock_merchant_listing(monkeypatch):
    monkeypatch.setattr(db, "get_listings", lambda: [])
    response = client.post("/api/agents/chat", json={
        "query": "Order an unlisted Aura product for ₹12,499",
        "user_id": "usr_unlisted_order",
        "explicit_order": True
    })
    assert response.status_code == 409
    assert "No order was recorded" in response.json()["detail"]
    assert client.get("/api/orders?user_id=usr_unlisted_order").json() == []

def test_out_of_stock_merchant_products_are_not_recommended(monkeypatch):
    monkeypatch.setattr(db, "get_listings", lambda: [{
        "id": "SKU-AURA-OOS",
        "name": "Aura Silent Mechanical Keyboard",
        "merchant": "Aura Studio",
        "category": "Hardware",
        "price": 12499,
        "stock": 0,
        "status": "Verified & Active",
        "specs": "Hot-swappable switches"
    }])

    def disable_external_search(*_args, **_kwargs):
        raise RuntimeError("External search is disabled in this test.")

    monkeypatch.setattr(product_fetcher.client, "get", disable_external_search)
    results = product_fetcher.search_online_products("Aura Silent Mechanical Keyboard")
    assert results == []

def test_approval_does_not_report_success_for_unknown_order():
    response = client.post("/api/governance/approve", json={
        "proposal_id": "PROP-UNKNOWN",
        "approval_token": "test-token",
        "user_id": "usr_priya",
        "decision": "APPROVE"
    })
    assert response.status_code == 404

def test_explicit_order_is_not_confirmed_when_persistence_fails(monkeypatch):
    monkeypatch.setattr(db, "get_listings", lambda: [{
        "id": "SKU-QUIET-LAPTOP",
        "name": "Quiet Study Laptop",
        "category": "Hardware",
        "price": 28990,
        "stock": 5,
        "status": "Verified & Active",
        "specs": "Quiet lightweight notebook"
    }])

    def fail_create_order(**kwargs):
        raise RuntimeError("database unavailable")

    monkeypatch.setattr(db, "create_order", fail_create_order)
    response = client.post("/api/agents/chat", json={
        "query": "Find me a quiet study laptop under ₹30,000",
        "user_id": "usr_persistence_failure",
        "explicit_order": True
    })
    assert response.status_code == 503
    assert "No order was confirmed" in response.json()["detail"]

def test_sla_metrics_endpoint():
    response = client.get("/api/sla/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "gov_p95_ms" in data
    assert "llm_p95_s" in data
    if data["total_evaluations"]:
        assert data["gov_p95_ms"] <= 500.0
        assert data["enforcement_pct"] == 100.0
        assert data["audit_completeness_pct"] == 100.0
    else:
        assert data["status"] == "NO_DATA"
        assert data["gov_p95_ms"] is None
        assert data["enforcement_pct"] is None

def test_sla_metrics_only_report_recorded_transactions():
    monitor = SLAMonitor()
    empty_metrics = monitor.get_aggregated_metrics()
    assert empty_metrics["total_evaluations"] == 0
    assert empty_metrics["gov_p95_ms"] is None

    monitor.record_transaction(
        endpoint="/test",
        llm_latency_ms=100.0,
        gov_latency_ms=25.0,
        governance_enforced=True,
        audit_logged=False
    )
    metrics = monitor.get_aggregated_metrics()
    assert metrics["total_evaluations"] == 1
    assert metrics["gov_p95_ms"] == 25.0
    assert metrics["audit_completeness_pct"] == 0.0

def test_audit_logs_endpoint():
    response = client.get("/api/audit/logs")
    assert response.status_code == 200
    data = response.json()
    assert "logs" in data
    assert len(data["logs"]) > 0
    # Verify cryptographic hash present
    first_log = data["logs"][0]
    assert "sha256_hash" in first_log
    assert len(first_log["sha256_hash"]) == 64

def test_governance_evaluation_summary_endpoint():
    response = client.get("/api/governance/evaluation-summary")
    assert response.status_code == 200
    data = response.json()
    assert "total_proposals_evaluated" in data
    assert "auto_executed_actions" in data
    assert "actions_requiring_approval" in data
    assert "blocked_actions" in data
    assert "human_approval_rate_pct" in data

def test_merchant_listings_endpoints():
    # 1. Create a listing
    new_listing = {
        "name": "Handmade Hinoki Wood Coaster",
        "merchant": "Kiso Artisans",
        "price": 1250.0,
        "stock": 15,
        "category": "Living"
    }
    create_res = client.post("/api/listings", json=new_listing)
    assert create_res.status_code == 200
    assert create_res.json()["status"] == "SUCCESS"
    assert create_res.json()["governance"]["decision"] == "AUTO_EXECUTE"
    listing_id = create_res.json()["listing"]["id"]

    # 2. Fetch listings and verify
    get_res = client.get("/api/listings")
    assert get_res.status_code == 200
    listings = get_res.json()
    assert any(l["id"] == listing_id for l in listings)

    audit_res = client.get("/api/audit/logs")
    assert audit_res.status_code == 200
    assert any(log["action_type"] == "CREATE_LISTING" for log in audit_res.json()["logs"])

def test_uploaded_catalog_is_repeatable_and_searchable_by_buyers(monkeypatch):
    catalog_path = Path(__file__).resolve().parents[2] / "public" / "sample_merchant_catalog.pdf"
    catalog_bytes = catalog_path.read_bytes()

    def disable_external_search(*_args, **_kwargs):
        raise RuntimeError("External search is disabled in this test.")

    monkeypatch.setattr(product_fetcher.client, "get", disable_external_search)
    for _ in range(2):
        response = client.post(
            "/api/merchant/upload-catalog",
            files={"file": ("sample_merchant_catalog.pdf", catalog_bytes, "application/pdf")},
            data={"vendor_id": "VEN-BLR-001", "merchant_name": "Aura Craft & Tech Studios"}
        )
        assert response.status_code == 200
        assert response.json()["count"] == 6

    uploaded_ids = {f"SKU-AURA-{number}" for number in range(801, 807)}
    catalog = client.get("/api/listings").json()
    merchant_listings = [
        listing for listing in catalog
        if listing["merchant"] == "Aura Craft & Tech Studios"
    ]
    assert {listing["id"] for listing in merchant_listings} == uploaded_ids
    assert all(listing["stock"] > 0 for listing in merchant_listings)

    buyer_results = client.get(
        "/api/products/search",
        params={"q": "Aura Pro Silent Mechanical Keyboard"}
    ).json()["results"]
    assert any(product["id"] == "SKU-AURA-801" for product in buyer_results)

def test_buyer_agent_ranks_uploaded_products_by_product_terms(monkeypatch):
    listings = [
        {
            "id": "SKU-KEYBOARD",
            "name": "Aura Mechanical Keyboard",
            "category": "Hardware",
            "price": 12499,
            "stock": 25,
            "specs": "Hot-swappable switches"
        },
        {
            "id": "SKU-LAPTOP",
            "name": "Aura Quiet Study Laptop",
            "category": "Hardware",
            "price": 28990,
            "stock": 10,
            "specs": "Lightweight notebook"
        }
    ]
    monkeypatch.setattr(db, "get_listings", lambda: listings)

    proposal = BuyerAgent().search_and_propose("Recommend a hardware laptop")
    assert proposal.product_id == "SKU-LAPTOP"

def test_order_dispatch_endpoint():
    db.create_order(
        order_id="CRN-TEST-DISPATCH",
        user_id="test-buyer",
        product_id="test-product",
        product_name="Test product",
        specs="Test order",
        price=10.0,
        merchant="Test merchant",
        status="placed",
        destination="Test destination",
        sha256="test-hash"
    )
    dispatch_res = client.post("/api/orders/dispatch", json={"order_id": "CRN-88421"})
    assert dispatch_res.status_code == 404

    dispatch_res = client.post("/api/orders/dispatch", json={"order_id": "CRN-TEST-DISPATCH"})
    assert dispatch_res.status_code == 200
    data = dispatch_res.json()
    assert data["status"] == "DISPATCHED"
    assert data["order_id"] == "CRN-TEST-DISPATCH"


def test_cart_persistence_endpoints():
    uid = "test-cart-user"
    client.delete(f"/api/cart/{uid}/clear")

    add_res = client.post(f"/api/cart/{uid}/add", json={
        "product_id": "SKU-TEST-1",
        "product_name": "Test Ceramic Lamp",
        "price": 2500.0,
        "quantity": 2,
        "merchant": "Studio Test"
    })
    assert add_res.status_code == 200
    assert add_res.json()["status"] == "ADDED"

    get_res = client.get(f"/api/cart/{uid}")
    assert get_res.status_code == 200
    cart = get_res.json()
    assert cart["count"] == 1
    assert cart["total"] == 5000.0

    del_res = client.delete(f"/api/cart/{uid}/remove/SKU-TEST-1")
    assert del_res.status_code == 200
    assert client.get(f"/api/cart/{uid}").json()["count"] == 0


def test_inventory_stock_and_price_update():
    create_res = client.post("/api/listings", json={
        "name": "Test Artisan Desk",
        "merchant": "Studio Test",
        "price": 12000.0,
        "stock": 5,
        "category": "Workspace"
    })
    assert create_res.status_code == 200
    listing_id = create_res.json()["listing"]["id"]

    stock_res = client.patch(f"/api/listings/{listing_id}/stock", json={"stock": 12})
    assert stock_res.status_code == 200
    assert stock_res.json()["new_stock"] == 12

    price_res = client.patch(f"/api/listings/{listing_id}/price", json={"price": 13500.0})
    assert price_res.status_code == 200
    assert price_res.json()["new_price"] == 13500.0

    detail_res = client.get(f"/api/products/{listing_id}/detail")
    assert detail_res.status_code == 200
    assert detail_res.json()["stock"] == 12
    assert detail_res.json()["price"] == 13500.0


def test_delivery_estimate_and_status_update():
    est_res = client.get("/api/delivery/estimate", params={"product_id": "SKU-AURA-801", "locality": "Indiranagar, Bengaluru"})
    assert est_res.status_code == 200
    assert "estimated_delivery" in est_res.json()

    db.create_order(
        order_id="CRN-TEST-DELIV",
        user_id="test-buyer",
        product_id="test-product",
        product_name="Test product",
        specs="Test order",
        price=100.0,
        merchant="Test merchant",
        status="dispatched",
        destination="Indiranagar",
        sha256="test-hash"
    )
    deliv_res = client.post("/api/delivery/update", json={"order_id": "CRN-TEST-DELIV", "status": "delivered"})
    assert deliv_res.status_code == 200
    assert deliv_res.json()["internal_status"] == "delivered"


def test_vendor_revenue_dashboard():
    rev_res = client.get(
        "/api/vendor/VEN-BLR-001/revenue",
        headers={"X-Cairn-Vendor-Id": "VEN-BLR-001"},
    )
    assert rev_res.status_code == 200
    body = rev_res.json()
    assert body["vendor_id"] == "VEN-BLR-001"
    assert "summary" in body
    assert "net_earnings_inr" in body["summary"]


def test_ask_aria_ollama_qa():
    res = client.post("/api/agents/ask", json={
        "query": "why is this a good purchase?",
        "user_id": "usr_priya",
        "active_product": {
            "name": "Aura Mechanical Keyboard",
            "price": 12499,
            "specs": "Gasket-mounted, hot-swappable tactile switches",
            "partner": "Aura Craft & Tech Studios"
        },
        "location": "Bengaluru"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert isinstance(data["answer"], str) and len(data["answer"].strip()) > 0
    assert "provider" in data


def test_pdf_upload_for_selected_vendor_and_governed_buyer_order_allocation(monkeypatch):
    catalog_path = Path(__file__).resolve().parents[2] / "public" / "sample_merchant_catalog.pdf"
    catalog_bytes = catalog_path.read_bytes()

    def disable_external_search(*_args, **_kwargs):
        raise RuntimeError("External search is disabled in this test.")

    monkeypatch.setattr(product_fetcher.client, "get", disable_external_search)

    upload_res = client.post(
        "/api/merchant/upload-catalog",
        files={"file": ("sample_merchant_catalog.pdf", catalog_bytes, "application/pdf")},
        data={"vendor_id": "VEN-BLR-002", "merchant_name": "Koramangala Artisan Hub"},
    )
    assert upload_res.status_code == 200
    assert upload_res.json()["count"] == 6

    vendor_listings = client.get("/api/listings", params={"vendor_id": "VEN-BLR-002"}).json()
    assert any(l["id"] == "SKU-AURA-801" and l["vendor_id"] == "VEN-BLR-002" for l in vendor_listings)

    offers_res = client.get("/api/products/prod-9a4cf0d8599150e7/offers", params={"locality": "Koramangala"})
    assert offers_res.status_code == 200
    assert any(o["vendor_id"] == "VEN-BLR-002" for o in offers_res.json()["eligible"])

    chat_res = client.post(
        "/api/agents/chat",
        json={
            "query": "Order Aura Pro Silent Mechanical Keyboard from VEN-BLR-002",
            "user_id": "usr_e2e_buyer",
            "explicit_order": True,
            "locality": "Koramangala",
        },
    )
    assert chat_res.status_code == 200
    chat_data = chat_res.json()
    assert chat_data["workflow_state"]["governance_result"]["decision"] == "AUTO_EXECUTE"
    assert chat_data["allocation"]["status"] == "ALLOCATED"
    assert chat_data["allocation"]["vendor"]["vendor_id"] == "VEN-BLR-002"

    order_id = chat_data["allocation"]["order_id"]
    inbox_res = client.get(
        "/api/vendor/orders",
        headers={"X-Cairn-Vendor-Id": "VEN-BLR-002"},
    )
    assert inbox_res.status_code == 200
    inbox_orders = inbox_res.json()["orders"]
    matched_order = next((o for o in inbox_orders if o["id"] == order_id), None)
    assert matched_order is not None
    assert matched_order["status"] == "allocated"
    assert matched_order["is_legacy_seller_order"] is False
    assert matched_order["allocation"]["vendor_id"] == "VEN-BLR-002"

    ack_res = client.post(
        f"/api/vendor/orders/{order_id}/acknowledge",
        headers={"X-Cairn-Vendor-Id": "VEN-BLR-002"},
    )
    assert ack_res.status_code == 200
    assert ack_res.json()["status"] == "ACKNOWLEDGED"





