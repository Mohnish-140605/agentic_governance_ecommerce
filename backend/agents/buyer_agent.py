"""
Buyer Agent (Aria Shopper).
Acts as a customer fiduciary: understands requirements, filters catalog by preferences,
and constructs typed ActionProposal objects for Governance evaluation.
Aligned with Section 4.A and Objective 1 of Project_Docs.docx.
"""

import re
from typing import Dict, Any, List, Optional
from ..models.schemas import ActionProposal, AgentRole, ActionType

class BuyerAgent:
    def __init__(self, agent_id: str = "aria_buyer_01", user_id: str = "usr_priya"):
        self.agent_id = agent_id
        self.user_id = user_id

    def parse_budget(self, query: str) -> Optional[float]:
        q = query.lower()
        match_k = re.search(r'(?:under|below|budget(?:\s*of|\s*is|\s*under)?)\s*₹?\s*(\d+(?:\.\d+)?)\s*k\b', q)
        if match_k:
            return float(match_k.group(1)) * 1000.0
        
        match_l = re.search(r'(?:under|below|budget(?:\s*of|\s*is|\s*under)?)\s*₹?\s*(\d+(?:\.\d+)?)\s*l(?:akh)?\b', q)
        if match_l:
            return float(match_l.group(1)) * 100000.0
        
        match_digits = re.search(r'(?:under|below|budget(?:\s*of|\s*is|\s*under)?)\s*₹?\s*(\d[\d,]*)', q)
        if match_digits:
            clean = match_digits.group(1).replace(',', '')
            val = float(clean)
            if val > 100:
                return val

        # Standalone patterns
        match_standalone_k = re.search(r'\b(\d+(?:\.\d+)?)\s*k\b', q)
        if match_standalone_k:
            return float(match_standalone_k.group(1)) * 1000.0

        return None

    def search_and_propose(self, user_query: str) -> Optional[ActionProposal]:
        q = user_query.lower()
        preferred_vendor_match = re.search(r"\b(VEN-[A-Z]+-\d+)\b", user_query, re.I)
        preferred_vendor_id = preferred_vendor_match.group(1).upper() if preferred_vendor_match else None
        parsed_budget = self.parse_budget(user_query)
        stop_words = {
            "find", "show", "get", "me", "the", "a", "an", "for", "under",
            "below", "budget", "of", "is", "want", "buy", "order", "please",
            "recommend", "suggest", "best", "within", "my", "some"
        }
        query_words = {
            word for word in re.findall(r"[a-z0-9]+", q)
            if len(word) > 2 and word not in stop_words and not word.isdigit()
            and not (preferred_vendor_id and word in {"ven", "blr"})
        }
        synonyms = {
            "silent": {"quiet", "noise"}, "quiet": {"silent", "noise"},
            "keyboard": {"keyboards"}, "keyboards": {"keyboard"},
            "laptop": {"notebook", "computer"}, "notebook": {"laptop", "computer"},
            "headphones": {"headphone", "headset", "earbuds", "earphones"},
            "chair": {"armchair"}, "armchair": {"chair"},
            "overshirt": {"shirt", "apparel", "clothing"},
        }
        expanded_words = set(query_words)
        for word in query_words:
            expanded_words.update(synonyms.get(word, set()))

        matched = []
        from ..models.database import db
        for l in db.get_listings():
            name = str(l.get("name") or "")
            category = str(l.get("category") or "Living")
            specs = str(l.get("specs") or "")
            status = str(l.get("status") or "").lower()
            if int(l.get("stock") or 0) <= 0 or any(
                state in status for state in ("inactive", "blocked", "suspended")
            ):
                continue
            name_words = set(re.findall(r"[a-z0-9]+", name.lower()))
            specs_words = set(re.findall(r"[a-z0-9]+", specs.lower()))
            category_words = set(re.findall(r"[a-z0-9]+", category.lower()))
            name_hits = len(expanded_words & name_words)
            spec_hits = len(expanded_words & specs_words)
            category_hits = len(expanded_words & category_words)
            required_hits = 1 if len(query_words) == 1 else 2
            total_hits = name_hits + spec_hits + category_hits
            score = (name_hits * 10 + spec_hits * 2 + category_hits) if (name_hits >= 1 and total_hits >= required_hits) else 0
            if q.strip() in name.lower():
                score += 5
            if score:
                matched.append({
                    "id": l["id"],
                    "name": name,
                    "category": category,
                    "price": float(l.get("price", 1000.0)),
                    "specs": specs or f"{category} · Verified Merchant Catalog",
                    "acoustics": "Certified Operation",
                    "partner": l.get("merchant", "Verified Merchant"),
                    "vendor_id": l.get("vendor_id") or "",
                    "verified": True,
                    "delivery": "Local Fulfilment",
                    "keywords": sorted(name_words | specs_words),
                    "match_score": score,
                    "is_merchant_listing": True,
                    "stock": int(l.get("stock") or 0)
                })

        if preferred_vendor_id:
            matched = [item for item in matched if str(item.get("vendor_id") or "").upper() == preferred_vendor_id]

        matched_count = len(matched)
        if not matched:
            return None

        matched.sort(key=lambda item: item["match_score"], reverse=True)

        # Sort items by closest to parsed budget if available
        if parsed_budget:
            within_budget = [p for p in matched if p["price"] <= parsed_budget]
            if within_budget:
                within_budget.sort(
                    key=lambda x: (x["match_score"], x["price"]),
                    reverse=True
                )
                selected = within_budget[0]
            else:
                selected = min(matched, key=lambda x: (x["price"], -x["match_score"]))
        else:
            selected = matched[0]

        # Construct structured proposal
        return ActionProposal(
            agent_id=self.agent_id,
            agent_role=AgentRole.BUYER_AGENT,
            action_type=ActionType.PROPOSE_ORDER,
            product_id=selected["id"],
            product_name=selected["name"],
            category=selected["category"],
            requested_price=selected["price"],
            user_budget=parsed_budget or selected["price"],
            merchant_id=selected["partner"],
            user_id=self.user_id,
            metadata={
                "acoustics": selected.get("acoustics", ""),
                "specs": selected.get("specs", ""),
                "matched_count": matched_count,
                "is_merchant_listing": selected.get("is_merchant_listing", False),
                "stock": selected.get("stock", 0),
                "vendor_id": selected.get("vendor_id") or "",
                "merchant_trust_score": 99.4
            }
        )

