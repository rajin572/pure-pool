"""Generate the contract views from the root Postman collection.

Usage (from the workspace root):
    python project-docs/scripts/gen_contract.py

Writes two generated files (never edit them by hand):
  - project-docs/04-architecture/api-spec.yaml   OpenAPI 3.0 view of the collection
  - project-docs/05-delivery/endpoints.md        endpoint inventory with consumer tags

The Postman collection stays the contract: api-spec.yaml only re-expresses it
(paths, params, request bodies and the saved example responses). No schemas are
inferred. Consumer tags live only in the TAGS map below. The script fails when an
endpoint has no tag, so a new endpoint can't slip through unplanned.
"""

import json
import re
import sys
from pathlib import Path

try:
    import yaml  # PyYAML is optional
except ImportError:
    yaml = None

ROOT = Path(__file__).resolve().parents[2]
COLLECTION = ROOT / "Pure Pool API.postman_collection.json"
OUT_MD = ROOT / "project-docs" / "05-delivery" / "endpoints.md"
OUT_SPEC = ROOT / "project-docs" / "04-architecture" / "api-spec.yaml"
TASKS_LINK = "tasks/"  # relative to OUT_MD

# Folder -> phase number / plan file (dependency order, not Postman order).
PHASES = {
    "Authentication": ("01", "01-authentication.md"),
    "User": ("02", "02-user.md"),
    "Catalog": ("03", "03-catalog.md"),
    "Customers": ("04", "04-customers.md"),
    "Team": ("05", "05-team.md"),
    "Pools": ("06", "06-pools.md"),
    "Sales": ("07", "07-sales.md"),
    "Billing": ("08", "08-billing.md"),
    "Field Operations": ("09", "09-field-operations.md"),
    "Service Requests": ("10", "10-service-requests.md"),
    "Support & AI": ("11", "11-support-ai.md"),
    "Administration": ("12", "12-administration.md"),
}

# Consumer tags (source: backend_purepool/docs/API_IMPLEMENTATION_GUIDE.md, cross-checked
# against the authorize(...) guards in backend_purepool/src/routes/*.routes.js on 2026-11-23).
#   ADMIN = Back Office dashboard, WEB = customer website, BOTH = both apps,
#   TECH  = technician-app only (wired only in purepool_technician_app, ADR-0007),
#   a trailing "?" = guide does not name a screen; confirm at phase start.
TAGS = {
    # Authentication
    ("POST", "/auth/register"): "WEB",
    ("POST", "/auth/login"): "BOTH",
    ("POST", "/auth/refresh"): "BOTH",
    ("POST", "/auth/logout"): "BOTH",
    ("POST", "/auth/forgot-password"): "BOTH",
    ("POST", "/auth/reset-password"): "BOTH",
    ("POST", "/auth/verify-email"): "WEB",
    ("POST", "/auth/resend-verification"): "WEB",
    ("POST", "/auth/verify-reset-code"): "BOTH",
    ("GET", "/public/plans"): "WEB",
    # User
    ("GET", "/auth/me"): "BOTH",
    ("PATCH", "/auth/me"): "BOTH",
    ("POST", "/auth/change-password"): "BOTH",
    ("POST", "/auth/request-verification"): "WEB?",
    ("GET", "/notifications"): "WEB",
    ("PATCH", "/notifications/{{notificationId}}/read"): "WEB",
    ("POST", "/uploads"): "BOTH",
    ("POST", "/auth/me/deletion-request"): "WEB?",  # no role guard; guide lists it for the technician app only
    ("GET", "/notifications/unread-count"): "WEB",
    ("POST", "/notifications/read-all"): "WEB",
    ("GET", "/onboarding"): "WEB",
    ("POST", "/onboarding/pool"): "WEB",
    # Customers
    ("GET", "/customers"): "ADMIN",
    ("GET", "/customers/{{customerId}}"): "ADMIN",
    ("GET", "/signups"): "ADMIN",
    ("POST", "/signups/{{signupId}}/review"): "ADMIN",
    ("GET", "/search"): "ADMIN",
    ("GET", "/signups/{{signupId}}"): "ADMIN",
    ("PATCH", "/customers/{{customerId}}/status"): "ADMIN",
    ("DELETE", "/customers/{{customerId}}"): "ADMIN",
    ("GET", "/customers/{{customerId}}/notes"): "ADMIN",
    ("POST", "/customers/{{customerId}}/notes"): "ADMIN",
    ("POST", "/properties"): "WEB?",
    ("GET", "/properties"): "WEB?",
    ("PATCH", "/properties/{{propertyId}}"): "WEB",
    ("POST", "/public/leads"): "WEB",
    ("GET", "/leads"): "ADMIN?",
    ("PATCH", "/leads/{{leadId}}"): "ADMIN?",
    # Client document of 22 December 2026
    ("POST", "/leads"): "ADMIN",
    ("GET", "/leads/export"): "ADMIN",
    ("POST", "/leads/import"): "ADMIN",
    ("POST", "/customers/{{customerId}}/password"): "ADMIN",
    ("GET", "/stock-items"): "ADMIN",
    ("POST", "/stock-items"): "ADMIN",
    ("PATCH", "/stock-items/{{stockItemId}}"): "ADMIN",
    ("POST", "/stock-items/{{stockItemId}}/movements"): "ADMIN",
    ("GET", "/stock-movements"): "ADMIN",
    ("GET", "/costs/summary"): "ADMIN",
    ("POST", "/quotes/{{quoteId}}/share"): "ADMIN",
    ("GET", "/quote-links/{{quoteShareToken}}"): "WEB",
    ("GET", "/quote-links/{{quoteShareToken}}/pdf"): "WEB",
    ("POST", "/visits/{{visitId}}/replan"): "ADMIN",
    ("PUT", "/pools/{{poolId}}/visit-slot"): "WEB",
    # Team
    ("POST", "/staff/accept-invite"): "ADMIN",
    ("GET", "/staff"): "ADMIN",
    ("POST", "/staff/invite"): "ADMIN",
    ("PATCH", "/staff/{{staffId}}"): "ADMIN",
    ("GET", "/technicians"): "ADMIN",
    ("POST", "/technicians"): "ADMIN",
    ("PATCH", "/technicians/{{technicianProfileId}}"): "ADMIN",
    ("GET", "/technicians/{{technicianProfileId}}"): "ADMIN",
    ("GET", "/technician/home"): "TECH",
    ("POST", "/technician/location"): "TECH",
    ("GET", "/technicians/{{technicianProfileId}}/availability-impact"): "ADMIN",
    ("POST", "/technicians/{{technicianProfileId}}/unavailability"): "ADMIN",
    ("DELETE", "/technicians/{{technicianProfileId}}/unavailability"): "ADMIN",
    ("POST", "/technicians/{{technicianProfileId}}/remove"): "ADMIN",
    # Pools
    ("POST", "/pools"): "WEB?",
    ("GET", "/pools"): "BOTH",
    ("GET", "/pools/{{poolId}}"): "BOTH",
    ("PATCH", "/pools/{{poolId}}"): "BOTH",
    ("GET", "/pools/{{poolId}}/water"): "BOTH",
    ("GET", "/pools/{{poolId}}/equipment"): "BOTH",
    ("POST", "/equipment"): "ADMIN?",  # route allows office roles; admin pool drawer has an Equipment tab
    ("PATCH", "/equipment/{{equipmentId}}"): "ADMIN?",
    ("POST", "/equipment/{{equipmentId}}/replace"): "TECH",
    ("POST", "/pools/{{poolId}}/corrections"): "TECH",
    ("POST", "/pool-corrections/{{correctionId}}/review"): "ADMIN",
    ("GET", "/pool-corrections"): "ADMIN",
    ("GET", "/documents"): "WEB",
    ("POST", "/documents"): "ADMIN?",
    # Catalog
    ("GET", "/plans"): "BOTH",
    ("POST", "/plans"): "ADMIN",
    ("PATCH", "/plans/{{planId}}"): "ADMIN",
    ("GET", "/catalog"): "ADMIN",
    ("POST", "/catalog"): "ADMIN",
    ("PATCH", "/catalog/{{catalogItemId}}"): "ADMIN",
    ("GET", "/catalog/field"): "TECH",
    ("GET", "/water-ranges"): "ADMIN",
    ("PUT", "/catalog/order"): "ADMIN",
    ("DELETE", "/catalog/{{catalogItemId}}"): "ADMIN",
    # Sales
    ("GET", "/quotes"): "BOTH",
    ("POST", "/quotes"): "TECH",
    ("GET", "/quotes/{{quoteId}}"): "BOTH",
    ("PATCH", "/quotes/{{quoteId}}/price"): "ADMIN",
    ("POST", "/quotes/{{quoteId}}/send"): "ADMIN",
    ("POST", "/quotes/{{quoteId}}/respond"): "WEB",
    ("POST", "/quotes/{{quoteId}}/repair-sign"): "WEB",
    ("POST", "/quotes/{{quoteId}}/repair-balance"): "ADMIN",
    ("POST", "/quotes/{{quoteId}}/reopen"): "WEB",
    ("GET", "/quotes/{{quoteId}}/pdf"): "BOTH",
    ("POST", "/quotes/{{quoteId}}/remind"): "ADMIN",
    ("POST", "/quotes/{{quoteId}}/revise"): "ADMIN",
    ("POST", "/quotes/{{quoteId}}/cancel"): "ADMIN",
    ("GET", "/contracts"): "BOTH",
    ("GET", "/contracts/{{contractId}}"): "BOTH",
    ("PATCH", "/contracts/{{contractId}}"): "ADMIN",
    ("POST", "/contracts/{{contractId}}/sign"): "WEB",
    ("POST", "/contracts/renewals"): "ADMIN",
    ("POST", "/contracts"): "ADMIN",
    ("GET", "/contracts/{{contractId}}/pdf"): "BOTH",
    # Billing
    ("GET", "/invoices"): "BOTH",
    ("GET", "/invoices/{{invoiceId}}"): "BOTH",
    ("POST", "/invoices"): "ADMIN",
    ("POST", "/invoices/{{invoiceId}}/manual-payment"): "ADMIN",
    ("POST", "/invoices/{{invoiceId}}/payment-intent"): "WEB",
    ("GET", "/invoices/summary"): "ADMIN",
    ("GET", "/invoices/next-number"): "ADMIN",
    ("POST", "/invoices/{{invoiceId}}/issue"): "ADMIN",
    ("POST", "/invoices/{{invoiceId}}/remind"): "ADMIN",
    ("POST", "/invoices/{{invoiceId}}/void"): "ADMIN",
    ("GET", "/invoices/{{invoiceId}}/pdf"): "BOTH",
    ("GET", "/pending-charges"): "ADMIN",
    ("POST", "/pending-charges"): "ADMIN",
    ("POST", "/pending-charges/{{pendingChargeId}}/review"): "ADMIN",
    ("POST", "/pending-charges/{{pendingChargeId}}/invoice"): "ADMIN",
    ("GET", "/pools/{{poolId}}/extra-visit-entitlements"): "ADMIN?",
    ("POST", "/visits/{{visitId}}/complimentary-entitlement"): "ADMIN?",
    # Field Operations
    ("GET", "/visits"): "BOTH",  # no role guard (controller.customerVisits): customer upcoming visits
    ("POST", "/visits"): "ADMIN",
    ("POST", "/visits/{{visitId}}/assign"): "ADMIN",
    ("POST", "/visits/auto-assign"): "ADMIN",
    ("PATCH", "/visits/{{visitId}}/status"): "ADMIN",
    ("POST", "/visits/{{visitId}}/complete-installation"): "TECH",
    ("GET", "/routes/{{technicianId}}"): "TECH",
    ("GET", "/visits/{{visitId}}"): "ADMIN",
    ("GET", "/visits/technician-suggestions"): "ADMIN",
    ("GET", "/schedule/board"): "ADMIN",
    ("GET", "/schedule/calendar"): "ADMIN",
    ("PATCH", "/visits/{{visitId}}/reschedule"): "ADMIN",
    ("POST", "/visits/{{visitId}}/restore"): "ADMIN",
    ("GET", "/schedules"): "ADMIN",
    ("POST", "/schedules"): "ADMIN",
    ("POST", "/schedules/{{scheduleId}}/generate"): "ADMIN",
    ("POST", "/visits/{{visitId}}/report"): "TECH",
    ("GET", "/visit-reports"): "BOTH",
    ("GET", "/visit-reports/{{reportId}}"): "BOTH",
    ("GET", "/visit-reports/{{reportId}}/pdf"): "BOTH",
    ("POST", "/visit-reports"): "ADMIN",
    ("POST", "/visit-reports/{{reportId}}/review"): "ADMIN",
    ("PUT", "/visits/{{visitId}}/report/draft"): "TECH",
    # Service Requests
    ("POST", "/service-requests"): "WEB",
    ("GET", "/service-requests"): "BOTH",
    ("POST", "/service-requests/{{serviceRequestId}}/assign"): "ADMIN",
    ("PATCH", "/service-requests/{{serviceRequestId}}/status"): "ADMIN",
    ("GET", "/service-requests/{{serviceRequestId}}"): "BOTH",
    ("POST", "/service-requests/{{serviceRequestId}}/cancel"): "WEB",
    ("POST", "/service-requests/{{serviceRequestId}}/unassign"): "ADMIN",
    ("GET", "/incidents"): "ADMIN",
    ("PATCH", "/incidents/{{incidentId}}"): "ADMIN",
    ("POST", "/incidents"): "TECH",
    ("GET", "/incidents/{{incidentId}}"): "ADMIN",
    ("POST", "/incidents/{{incidentId}}/dispatch"): "ADMIN",
    ("GET", "/warranty-claims"): "BOTH",
    ("POST", "/warranty-claims"): "BOTH",
    ("GET", "/warranty-claims/{{warrantyClaimId}}"): "BOTH",
    ("PATCH", "/warranty-claims/{{warrantyClaimId}}"): "ADMIN",
    # Support & AI
    ("POST", "/conversations"): "BOTH",
    ("GET", "/conversations"): "BOTH",
    ("GET", "/conversations/{{conversationId}}/messages"): "BOTH",
    ("POST", "/conversations/{{conversationId}}/messages"): "BOTH",
    ("POST", "/conversations/{{conversationId}}/ai-reply"): "WEB",
    ("POST", "/conversations/{{conversationId}}/handoff"): "WEB",
    ("PATCH", "/conversations/{{conversationId}}"): "ADMIN",
    ("POST", "/conversations/{{conversationId}}/read"): "BOTH",
    # Administration
    ("GET", "/dashboard/overview"): "ADMIN",
    ("GET", "/settings"): "ADMIN",
    ("PUT", "/settings/{{settingKey}}"): "ADMIN",
    ("GET", "/audit-logs"): "ADMIN?",
    ("GET", "/dashboard/navigation-counts"): "ADMIN",
    ("GET", "/settings/policies"): "ADMIN",
}


# Mobile app per endpoint (ADR-0007, mapped 2026-11-30 from the two apps' screens and the backend guide).
#   CA = customer app (purepool_main_app), TA = technician app (purepool_technician_app),
#   CA+TA = both, a trailing "?" = still waiting on a decision (D-01 extra pool, Q-39 location heartbeat).
#   Since the owner decision of 2026-11-30 every other app feature gets a screen (ADR-0007 amendment). Endpoints missing here are not used by either app.
APPS = {
    # Authentication
    ("POST", "/auth/register"): "CA",
    ("POST", "/auth/login"): "CA+TA",
    ("POST", "/auth/refresh"): "CA+TA",
    ("POST", "/auth/logout"): "CA+TA",
    ("POST", "/auth/forgot-password"): "CA+TA",
    ("POST", "/auth/reset-password"): "CA+TA",
    ("POST", "/auth/verify-email"): "CA",
    ("POST", "/auth/resend-verification"): "CA",
    ("POST", "/auth/verify-reset-code"): "CA+TA",
    # User
    ("GET", "/auth/me"): "CA+TA",
    ("PATCH", "/auth/me"): "CA+TA",
    ("POST", "/auth/change-password"): "CA+TA",
    ("GET", "/notifications"): "CA+TA",
    ("PATCH", "/notifications/{{notificationId}}/read"): "CA+TA",
    ("GET", "/notifications/unread-count"): "CA+TA",
    ("POST", "/notifications/read-all"): "CA+TA",
    ("POST", "/uploads"): "CA+TA",
    ("POST", "/auth/me/deletion-request"): "CA+TA",
    ("GET", "/onboarding"): "CA",
    ("POST", "/onboarding/pool"): "CA",
    # Catalog
    ("GET", "/plans"): "CA",
    ("GET", "/catalog/field"): "TA",
    # Customers
    ("POST", "/properties"): "CA?",
    ("PATCH", "/properties/{{propertyId}}"): "CA?",
    # Team
    ("GET", "/technician/home"): "TA",
    ("POST", "/technician/location"): "TA?",
    # Pools
    ("POST", "/pools"): "CA?",
    ("GET", "/pools"): "CA+TA",
    ("GET", "/pools/{{poolId}}"): "CA",
    ("PATCH", "/pools/{{poolId}}"): "CA?",
    ("GET", "/pools/{{poolId}}/water"): "CA",
    ("PUT", "/pools/{{poolId}}/visit-slot"): "CA",
    ("GET", "/pools/{{poolId}}/equipment"): "CA",
    ("POST", "/equipment"): "TA",
    ("PATCH", "/equipment/{{equipmentId}}"): "TA",
    ("POST", "/equipment/{{equipmentId}}/replace"): "TA",
    ("POST", "/pools/{{poolId}}/corrections"): "TA",
    ("GET", "/documents"): "CA",
    # Sales
    ("GET", "/quotes"): "CA",
    ("POST", "/quotes"): "TA",
    ("GET", "/quotes/{{quoteId}}"): "CA",
    ("POST", "/quotes/{{quoteId}}/respond"): "CA",
    ("POST", "/quotes/{{quoteId}}/repair-sign"): "CA",
    ("POST", "/quotes/{{quoteId}}/reopen"): "CA",
    ("GET", "/quotes/{{quoteId}}/pdf"): "CA",
    ("GET", "/contracts"): "CA",
    ("GET", "/contracts/{{contractId}}"): "CA",
    ("POST", "/contracts/{{contractId}}/sign"): "CA",
    ("GET", "/contracts/{{contractId}}/pdf"): "CA",
    # Billing
    ("GET", "/invoices"): "CA",
    ("GET", "/invoices/{{invoiceId}}"): "CA",
    ("POST", "/invoices/{{invoiceId}}/payment-intent"): "CA",
    ("GET", "/invoices/{{invoiceId}}/pdf"): "CA",
    # Field Operations
    ("GET", "/visits"): "TA",
    ("PATCH", "/visits/{{visitId}}/status"): "TA",
    ("POST", "/visits/{{visitId}}/complete-installation"): "TA",
    ("GET", "/routes/{{technicianId}}"): "TA",
    ("GET", "/visits/{{visitId}}"): "TA",
    ("GET", "/schedule/calendar"): "TA",
    ("POST", "/visits/{{visitId}}/report"): "TA",
    ("GET", "/visit-reports"): "CA",
    ("GET", "/visit-reports/{{reportId}}"): "CA",
    ("GET", "/visit-reports/{{reportId}}/pdf"): "CA",
    ("PUT", "/visits/{{visitId}}/report/draft"): "TA",
    # Service Requests
    ("POST", "/service-requests"): "CA",
    ("GET", "/service-requests"): "CA",
    ("GET", "/service-requests/{{serviceRequestId}}"): "CA",
    ("POST", "/service-requests/{{serviceRequestId}}/cancel"): "CA",
    ("POST", "/incidents"): "TA",
    # Support & AI
    ("POST", "/conversations"): "CA",
    ("GET", "/conversations"): "TA",
    ("GET", "/conversations/{{conversationId}}/messages"): "TA",
    ("POST", "/conversations/{{conversationId}}/messages"): "TA",
    ("POST", "/conversations/{{conversationId}}/ai-reply"): "CA",
    ("POST", "/conversations/{{conversationId}}/handoff"): "CA",
    ("POST", "/conversations/{{conversationId}}/read"): "TA",
}


VAR = re.compile(r"\{\{(\w+)\}\}")


def _url(req):
    u = req["url"]
    return u if isinstance(u, str) else u.get("raw", "")


def _parse_json(raw):
    """Parse a Postman raw body; unquoted {{var}} placeholders become strings."""
    if not raw.strip():
        return None
    for text in (raw, re.sub(r'(?<!")\{\{(\w+)\}\}(?!")', r'"{{\1}}"', raw)):
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            continue
    return raw


def _body_keys(req):
    body = req.get("body") or {}
    mode = body.get("mode")
    if mode == "raw":
        data = _parse_json(body.get("raw", ""))
        if isinstance(data, dict):
            return ", ".join(data)
        return "array" if isinstance(data, list) else ("raw" if data else "")
    if mode == "formdata":
        return "multipart: " + ", ".join(p["key"] for p in body.get("formdata", []))
    return ""


def _query(req):
    u = req["url"]
    return [q for q in u.get("query", []) if not q.get("disabled")] if isinstance(u, dict) else []


def load():
    data = json.loads(COLLECTION.read_text(encoding="utf-8-sig"))
    rows = []

    def walk(items, path):
        for it in items:
            if "item" in it:
                walk(it["item"], path + [it["name"]])
                continue
            req = it["request"]
            raw = re.sub(r"^\{\{baseUrl\}\}", "", _url(req)).split("?")[0]
            path_ = raw.replace("/api/v1", "", 1)
            rows.append({
                "folder": path[0],
                "sub": " / ".join(path[1:]),
                "name": it["name"],
                "method": req["method"],
                "path": path_,
                "noauth": (req.get("auth") or {}).get("type") == "noauth",
                "body": _body_keys(req),
                "query": ", ".join(q["key"] for q in _query(req)),
                "tag": TAGS.get((req["method"], path_)),
                "app": APPS.get((req["method"], path_), ""),
                "item": it,
            })

    walk(data["item"], [])
    return data, rows


def check(rows):
    missing = [r for r in rows if r["tag"] is None]
    for r in missing:
        print(f"UNTAGGED: {r['method']} {r['path']} ({r['name']})", file=sys.stderr)
    stale = sorted(set(APPS) - {(r["method"], r["path"]) for r in rows})
    for k in stale:
        print(f"APPS entry not in the collection: {k}", file=sys.stderr)
    unknown = sorted({r["folder"] for r in rows} - set(PHASES))
    if missing or unknown or stale:
        sys.exit(f"Untagged endpoints: {len(missing)}; folders without a phase: {unknown}")


def write_md(rows):
    total = {"ADMIN": 0, "WEB": 0, "BOTH": 0, "TECH": 0, "?": 0}
    apps = {"CA": 0, "TA": 0, "?": 0}
    for r in rows:
        a = r["app"]
        apps["CA"] += "CA" in a
        apps["TA"] += "TA" in a
        apps["?"] += a.endswith("?")
    for r in rows:
        total[r["tag"].rstrip("?")] += 1
        total["?"] += r["tag"].endswith("?")
    lines = [
        "# Endpoint inventory",
        "",
        "> **Generated** by `project-docs/scripts/gen_contract.py` from `Pure Pool API.postman_collection.json`. "
        "Do not edit by hand: change the `TAGS` map in the script and re-run it.",
        "",
        "Paths are relative to `{{baseUrl}}/api/v1`. Consumer: **ADMIN** = Back Office dashboard, "
        "**WEB** = customer website, **BOTH**, **TECH** = technician-app only (never wired in the web apps). "
        "`?` = no screen confirmed yet; settle it when the phase starts. Tags come from the backend's screen guide "
        "and were cross-checked against the route `authorize(...)` guards.",
        "",
        f"**{len(rows)} endpoints**: ADMIN {total['ADMIN']}, WEB {total['WEB']}, BOTH {total['BOTH']}, "
        f"TECH {total['TECH']}. {total['?']} still need a screen confirmed.",
        "",
        "App (mobile, [ADR-0007](../04-architecture/adr/0007-mobile-apps-join-the-integration.md)): **CA** = customer app "
        "(`purepool_main_app`), **TA** = technician app (`purepool_technician_app`), **CA+TA** = both, `?` = waiting on a "
        "decision (D-01 extra pool, Q-39 location); missing app screens are built (ADR-0007 amendment). Blank = no app uses it. Set in the `APPS` map of the script.",
        "",
        f"**App usage**: CA {apps['CA']}, TA {apps['TA']} ({apps['?']} waiting on a decision).",
        "",
    ]
    for folder, (num, task) in sorted(PHASES.items(), key=lambda kv: kv[1][0]):
        fr = [r for r in rows if r["folder"] == folder]
        lines += [f"## {num} · {folder} ({len(fr)}): task [{TASKS_LINK}{task}]({TASKS_LINK}{task})", "",
                  "| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |",
                  "|---|---|---|---|---|---|---|"]
        for r in fr:
            keys = "; ".join(x for x in (r["body"], ("query: " + r["query"]) if r["query"] else "") if x)
            auth = " (no auth)" if r["noauth"] else ""
            lines.append(f"| {r['tag']} | {r['app']} | {r['method']} | `{r['path']}`{auth} | {r['name']} | {r['sub']} | {keys} |")
        lines.append("")
    OUT_MD.write_text("\n".join(lines), encoding="utf-8")


def _op_id(name):
    words = re.sub(r"[^A-Za-z0-9 ]", " ", name).split()
    return words[0].lower() + "".join(w.capitalize() for w in words[1:])


def _request_body(req):
    body = req.get("body") or {}
    mode = body.get("mode")
    if mode == "raw":
        ex = _parse_json(body.get("raw", ""))
        if ex is None:
            return None
        return {"content": {"application/json": {"example": ex}}}
    if mode == "formdata":
        props = {}
        for p in body.get("formdata", []):
            props[p["key"]] = ({"type": "string", "format": "binary"} if p.get("type") == "file"
                               else {"type": "string", "example": p.get("value", "")})
        return {"content": {"multipart/form-data": {"schema": {"type": "object", "properties": props}}}}
    return None


def _responses(item):
    out = {}
    for ex in item.get("response", []):
        code = str(ex.get("code") or "default")
        ctype = "application/json"
        for h in ex.get("header") or []:
            if h.get("key", "").lower() == "content-type":
                ctype = h.get("value", ctype).split(";")[0]
        entry = out.setdefault(code, {"description": ex.get("status") or ex.get("name") or code, "content": {}})
        body = ex.get("body") or ""
        if ctype == "application/json":
            try:
                value = json.loads(body) if body.strip() else None
            except json.JSONDecodeError:
                value = body
        else:
            value = body[:200] if body else None
        if value is not None:
            examples = entry["content"].setdefault(ctype, {"examples": {}})["examples"]
            examples[re.sub(r"\W+", "_", ex.get("name") or code).strip("_") or code] = {"value": value}
        if not entry["content"]:
            del entry["content"]
    return out or {"default": {"description": "No saved example in the collection"}}


def write_spec(data, rows):
    paths = {}
    for r in rows:
        oa_path = "/api/v1" + VAR.sub(r"{\1}", r["path"])
        req = r["item"]["request"]
        params = [{"name": v, "in": "path", "required": True, "schema": {"type": "string"}}
                  for v in VAR.findall(r["path"])]
        for q in _query(req):
            params.append({"name": q["key"], "in": "query", "required": False,
                           "schema": {"type": "string"}, "example": q.get("value"),
                           **({"description": q["description"]} if q.get("description") else {})})
        op = {
            "tags": [r["folder"]],
            "summary": r["name"],
            "operationId": _op_id(r["name"]),
            "x-consumer": r["tag"],
            **({"x-app": r["app"]} if r["app"] else {}),
            "x-phase": PHASES[r["folder"]][0],
            "x-postman-folder": " / ".join(x for x in (r["folder"], r["sub"]) if x),
        }
        desc = req.get("description")
        if isinstance(desc, dict):
            desc = desc.get("content")
        if desc:
            op["description"] = desc
        if params:
            op["parameters"] = params
        rb = _request_body(req)
        if rb:
            op["requestBody"] = rb
        if r["noauth"]:
            op["security"] = []
        op["responses"] = _responses(r["item"])
        paths.setdefault(oa_path, {})[r["method"].lower()] = op

    spec = {
        "openapi": "3.0.3",
        "info": {
            "title": data["info"]["name"],
            "version": "postman-export",
            "description": "GENERATED by project-docs/scripts/gen_contract.py from the root Postman collection, "
                           "which is the integration contract. Do not edit by hand. Request and response bodies are the "
                           "collection's saved examples; no schemas are inferred. x-consumer = which app uses the "
                           "endpoint (ADMIN/WEB/BOTH/TECH, '?' = not yet confirmed); x-app = mobile app (CA customer app, "
                           "TA technician app); x-phase = delivery task number.",
        },
        "servers": [{"url": "http://localhost:5000", "description": "Local backend"}],
        "tags": [{"name": f, "x-phase": n} for f, (n, _) in sorted(PHASES.items(), key=lambda kv: kv[1][0])],
        "components": {"securitySchemes": {"bearerAuth": {"type": "http", "scheme": "bearer", "bearerFormat": "JWT"}}},
        "security": [{"bearerAuth": []}],
        "paths": paths,
    }
    header = "# GENERATED FILE - do not edit. Source: Pure Pool API.postman_collection.json\n"
    if yaml:
        body = yaml.safe_dump(spec, sort_keys=False, allow_unicode=True, width=120)
    else:  # JSON is valid YAML
        body = json.dumps(spec, indent=2, ensure_ascii=False) + "\n"
    OUT_SPEC.write_text(header + body, encoding="utf-8")
    text = OUT_SPEC.read_text(encoding="utf-8")
    back = yaml.safe_load(text) if yaml else json.loads(text.split("\n", 1)[1])
    ops = sum(len(v) for v in back["paths"].values())
    if ops != len(rows):
        sys.exit(f"api-spec round-trip mismatch: {ops} operations vs {len(rows)} requests")
    return ops


def main():
    data, rows = load()
    check(rows)
    write_md(rows)
    ops = write_spec(data, rows)
    print(f"Wrote {OUT_MD.relative_to(ROOT)} and {OUT_SPEC.relative_to(ROOT)}: {len(rows)} requests, {ops} operations")


if __name__ == "__main__":
    main()
