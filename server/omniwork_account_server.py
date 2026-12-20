#!/usr/bin/env python3
"""
===============================================================================
OMNIWORK ARENA — DEDICATED SEPARATE ACCOUNT, HOLD & MARKETPLACE SERVER (v5.2)
- Zero external pip dependencies (Pure Python 3.12 + built-in SQLite3)
- Supports ALL Account Types: PUBLIC, PERSONAL, BUYER, SELLER, AGENCY_OWNER, SUPER_ADMIN
- Full Account Hold System (ACTIVE / ON_HOLD / SUSPENDED + Hold Reason enforcement)
- PBKDF2-SHA256 Salted Password Hashing + Cryptographic Bearer Sessions
- Strict Double-Entry Ledger (SUM(DEBIT) == SUM(CREDIT)) & Owner Revenue Streams
- Full CORS enabled for https://mdaminulislamasif.github.io & Custom Domains
- Runs locally on http://127.0.0.1:8090 OR globally on Render / Railway / VPS
===============================================================================
"""
import hashlib
import hmac
import json
import os
import pathlib
import secrets
import sqlite3
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

BASE_DIR = pathlib.Path(__file__).resolve().parent
DB_PATH = os.environ.get("OMNIWORK_DB_PATH", str(BASE_DIR / "omniwork_accounts.db"))
HOST = os.environ.get("HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "8090"))
VALID_ROLES = {"PUBLIC", "PERSONAL", "BUYER", "SELLER", "AGENCY_OWNER", "SUPER_ADMIN"}


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(password: str, salt: str | None = None) -> str:
    s = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), s.encode("utf-8"), 120_000)
    return f"{s}${dk.hex()}"


def verify_password(password: str, stored: str) -> bool:
    if "$" not in stored:
        return False
    s, expected = stored.split("$", 1)
    actual = hash_password(password, s).split("$", 1)[1]
    return hmac.compare_digest(actual, expected)


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    return conn


def init_db():
    conn = get_conn()
    cur = conn.cursor()
    cur.executescript("""
        CREATE TABLE IF NOT EXISTS accounts (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'PERSONAL',
            active_mode TEXT NOT NULL DEFAULT 'PERSONAL',
            github_handle TEXT DEFAULT '',
            bio TEXT DEFAULT '',
            skills TEXT DEFAULT '',
            kyc_status TEXT NOT NULL DEFAULT 'VERIFIED',
            seller_level TEXT NOT NULL DEFAULT 'NEW',
            is_pro_vip INTEGER NOT NULL DEFAULT 0,
            connects INTEGER NOT NULL DEFAULT 25,
            account_status TEXT NOT NULL DEFAULT 'ACTIVE',
            hold_reason TEXT DEFAULT '',
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES accounts(id)
        );
        CREATE TABLE IF NOT EXISTS ledger_entries (
            id TEXT PRIMARY KEY,
            transaction_id TEXT NOT NULL,
            account_code TEXT NOT NULL,
            direction TEXT NOT NULL CHECK(direction IN ('DEBIT','CREDIT')),
            amount_cents INTEGER NOT NULL CHECK(amount_cents > 0),
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS monetization_events (
            id TEXT PRIMARY KEY,
            stream TEXT NOT NULL,
            actor TEXT NOT NULL,
            amount_cents INTEGER NOT NULL,
            detail TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            action TEXT NOT NULL,
            actor TEXT NOT NULL,
            details TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
    """)
    # Seed initial owner, seller, buyer accounts if empty
    cnt = cur.execute("SELECT COUNT(*) FROM accounts").fetchone()[0]
    if cnt == 0:
        ts = now_iso()
        seed_users = [
            ("usr_admin", "asif_owner", "আসিফ (প্ল্যাটফর্ম মালিক)", "admin@omniwork.local", hash_password("Admin@1234"),
             "SUPER_ADMIN", "SUPER_ADMIN", "mdaminulislamasif", "OmniWork Arena Founder & Full-Stack Engineer", "Architecture, FinTech, Python", "VERIFIED", "PRO", 1, 250, "ACTIVE", "", ts),
            ("usr_seller", "asif_dev", "আসিফ স্টুডিও (টপ সেলার)", "seller@omniwork.local", hash_password("Seller@1234"),
             "SELLER", "SELLER", "mdaminulislamasif", "Top Rated Web, Gaming & GitHub.io Portfolio Developer", "Next.js, Python, bKash, Gaming UI", "VERIFIED", "TOP_RATED", 1, 60, "ACTIVE", "", ts),
            ("usr_buyer", "alex_buyer", "আলেক্স কার্টার (ভেরিফায়েড বায়ার)", "buyer@omniwork.local", hash_password("Buyer@1234"),
             "BUYER", "BUYER", "", "Verified International Client", "Product, SaaS, Hiring", "VERIFIED", "NEW", 0, 30, "ACTIVE", "", ts),
        ]
        cur.executemany("""
            INSERT INTO accounts (id, username, full_name, email, password_hash, role, active_mode, github_handle, bio, skills,
                                  kyc_status, seller_level, is_pro_vip, connects, account_status, hold_reason, created_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, seed_users)
        # Seed balanced double-entry ledger entries (DEBIT == CREDIT)
        seed_ledger = [
            ("led_01", "TX-SEED-1", "GATEWAY:bKash", "DEBIT", 21100, ts),
            ("led_02", "TX-SEED-1", "SELLER_WALLET:asif_dev", "CREDIT", 18000, ts),
            ("led_03", "TX-SEED-1", "OWNER_REVENUE:SELLER_COMMISSION", "CREDIT", 2000, ts),
            ("led_04", "TX-SEED-1", "OWNER_REVENUE:BUYER_FEE", "CREDIT", 1100, ts),
        ]
        cur.executemany("INSERT INTO ledger_entries VALUES (?,?,?,?,?,?)", seed_ledger)
        cur.execute("INSERT INTO monetization_events VALUES (?,?,?,?,?,?)",
                    ("me_1", "SELLER_COMMISSION", "asif_dev", 2000, "Initial verified order commission (10%)", ts))
        cur.execute("INSERT INTO monetization_events VALUES (?,?,?,?,?,?)",
                    ("me_2", "BUYER_FEE", "alex_buyer", 1100, "Initial verified buyer protection fee (5.5%)", ts))
        cur.execute("INSERT INTO audit_logs (action, actor, details, created_at) VALUES (?,?,?,?)",
                    ("SERVER_INIT", "system", "Dedicated SQLite Account & Hold Server initialized.", ts))
    conn.commit()
    conn.close()


def row_to_user(r: sqlite3.Row, wallet_cents: int = 0) -> dict:
    return {
        "id": r["id"],
        "username": r["username"],
        "fullName": r["full_name"],
        "email": r["email"],
        "role": r["role"],
        "activeMode": r["active_mode"],
        "githubHandle": r["github_handle"],
        "bio": r["bio"],
        "skills": r["skills"],
        "kycStatus": r["kyc_status"],
        "sellerLevel": r["seller_level"],
        "isProVip": bool(r["is_pro_vip"]),
        "connects": r["connects"],
        "accountStatus": r["account_status"],
        "holdReason": r["hold_reason"],
        "walletUsd": round(max(0, wallet_cents) / 100.0, 2),
        "createdAt": r["created_at"],
    }


def compute_wallet_cents(conn: sqlite3.Connection, username: str) -> int:
    rows = conn.execute("SELECT direction, amount_cents FROM ledger_entries WHERE account_code=?", (f"SELLER_WALLET:{username}",)).fetchall()
    return sum(r["amount_cents"] if r["direction"] == "CREDIT" else -r["amount_cents"] for r in rows)


def post_balanced(conn: sqlite3.Connection, tx_id: str, entries: list[tuple[str, str, int]]):
    debits = sum(a for _, d, a in entries if d == "DEBIT" and a > 0)
    credits = sum(a for _, d, a in entries if d == "CREDIT" and a > 0)
    if debits != credits:
        raise ValueError(f"Ledger imbalance: DEBIT {debits} != CREDIT {credits}")
    ts = now_iso()
    for acct, direction, amt in entries:
        if amt <= 0:
            continue
        conn.execute(
            "INSERT INTO ledger_entries VALUES (?,?,?,?,?,?)",
            (f"led_{secrets.token_hex(5)}", tx_id, acct, direction, amt, ts),
        )


def compute_ledger_summary(conn: sqlite3.Connection) -> dict:
    rows = conn.execute("SELECT account_code, direction, amount_cents FROM ledger_entries").fetchall()
    debits = sum(r["amount_cents"] for r in rows if r["direction"] == "DEBIT")
    credits = sum(r["amount_cents"] for r in rows if r["direction"] == "CREDIT")
    streams = {
        "SELLER_COMMISSION": 0,
        "BUYER_FEE": 0,
        "PROMOTED_GIGS": 0,
        "CONNECTS_SALES": 0,
        "PRO_SUBSCRIPTIONS": 0,
        "WITHDRAWAL_FEE": 0,
    }
    escrow = 0
    gmv = 0
    for r in rows:
        ac, d, amt = r["account_code"], r["direction"], r["amount_cents"]
        if ac == "ESCROW_VAULT":
            escrow += amt if d == "CREDIT" else -amt
        elif ac.startswith("OWNER_REVENUE:"):
            k = ac.split(":", 1)[1]
            streams[k] = streams.get(k, 0) + (amt if d == "CREDIT" else -amt)
        elif ac.startswith("GATEWAY:") and d == "DEBIT":
            gmv += amt
    total_rev = sum(streams.values())
    return {
        "balanced": debits == credits,
        "totalDebitCents": debits,
        "totalCreditCents": credits,
        "escrowFloatUsd": round(max(0, escrow) / 100.0, 2),
        "platformRevenueUsd": round(total_rev / 100.0, 2),
        "totalGmvUsd": round(gmv / 100.0, 2),
        "streamsUsd": {k: round(v / 100.0, 2) for k, v in streams.items()},
    }


class OmniAccountHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {self.address_string()} - {fmt % args}", flush=True)

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Omni-Handshake, X-Omni-CSRF")

    def _send_json(self, data: dict, status: int = 200):
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        try:
            return json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            return {}

    def _current_user(self, conn: sqlite3.Connection):
        auth = self.headers.get("Authorization", "")
        tok = auth[7:].strip() if auth.startswith("Bearer ") else ""
        if not tok:
            return None
        row = conn.execute("""
            SELECT a.* FROM sessions s JOIN accounts a ON a.id = s.user_id WHERE s.token = ?
        """, (tok,)).fetchone()
        return row

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        path = urlparse(self.path).path
        conn = get_conn()
        try:
            me = self._current_user(conn)
            if path in ("/", "/api/v1/health"):
                cnt = conn.execute("SELECT COUNT(*) FROM accounts").fetchone()[0]
                hold_cnt = conn.execute("SELECT COUNT(*) FROM accounts WHERE account_status='ON_HOLD'").fetchone()[0]
                led = compute_ledger_summary(conn)
                return self._send_json({
                    "status": "ONLINE",
                    "engine": "Dedicated SQLite3 Account & Hold Server v5.2",
                    "port": PORT,
                    "usersCount": cnt,
                    "accountsOnHold": hold_cnt,
                    "ledgerBalanced": led["balanced"],
                    "ownerRevenueUsd": led["platformRevenueUsd"],
                })

            if path == "/api/v1/auth/me":
                if not me:
                    return self._send_json({"user": None})
                return self._send_json({"user": row_to_user(me, compute_wallet_cents(conn, me["username"]))})

            if path == "/api/v1/accounts/directory":
                rows = conn.execute("SELECT * FROM accounts ORDER BY created_at DESC").fetchall()
                accs = [row_to_user(r, compute_wallet_cents(conn, r["username"])) for r in rows]
                return self._send_json({
                    "accounts": accs,
                    "counts": {
                        "total": len(accs),
                        "active": sum(1 for a in accs if a["accountStatus"] == "ACTIVE"),
                        "onHold": sum(1 for a in accs if a["accountStatus"] == "ON_HOLD"),
                        "sellers": sum(1 for a in accs if a["role"] in ("SELLER", "PERSONAL", "AGENCY_OWNER")),
                        "buyers": sum(1 for a in accs if a["role"] in ("BUYER", "PERSONAL")),
                    },
                })

            if path == "/api/v1/wallet":
                led = compute_ledger_summary(conn)
                w_cents = compute_wallet_cents(conn, me["username"]) if me else compute_wallet_cents(conn, "asif_dev")
                entries = [dict(r) for r in conn.execute("SELECT * FROM ledger_entries ORDER BY rowid DESC LIMIT 30").fetchall()]
                return self._send_json({
                    "walletUsd": round(max(0, w_cents) / 100.0, 2),
                    "walletBdt": round((max(0, w_cents) / 100.0) * 120),
                    "fxUsdToBdt": 120,
                    "escrowFloatUsd": led["escrowFloatUsd"],
                    "platformRevenueUsd": led["platformRevenueUsd"],
                    "ledgerIntegrity": {"balanced": led["balanced"]},
                    "payouts": [],
                    "recentEntries": [
                        {"accountCode": e["account_code"], "direction": e["direction"],
                         "amountCents": e["amount_cents"], "transactionId": e["transaction_id"]}
                        for e in entries
                    ],
                })

            if path == "/api/v1/monetize/summary":
                led = compute_ledger_summary(conn)
                evs = [dict(r) for r in conn.execute("SELECT * FROM monetization_events ORDER BY rowid DESC LIMIT 25").fetchall()]
                vip_cnt = conn.execute("SELECT COUNT(*) FROM accounts WHERE is_pro_vip=1").fetchone()[0]
                return self._send_json({
                    "fxUsdToBdt": 120,
                    "totalOwnerProfitUsd": led["platformRevenueUsd"],
                    "totalOwnerProfitBdt": round(led["platformRevenueUsd"] * 120),
                    "totalGmvUsd": led["totalGmvUsd"],
                    "streamsUsd": led["streamsUsd"],
                    "ledgerBalanced": led["balanced"],
                    "promotedGigsCount": 1,
                    "proVipMembersCount": vip_cnt,
                    "commissionConfig": {"tier1Pct": 10.0, "buyerFeePct": 5.5},
                    "monetizationConfig": {"preset": "UPWORK_SMART", "withdrawalFeePct": 2.0, "proVipMonthlyUsd": 19.0},
                    "recentEvents": [
                        {"stream": e["stream"], "actor": e["actor"], "amountCents": e["amount_cents"], "detail": e["detail"]}
                        for e in evs
                    ],
                })

            return self._send_json({"error": f"Not found: {path}"}, 404)
        finally:
            conn.close()

    def do_POST(self):
        path = urlparse(self.path).path
        body = self._read_body()
        conn = get_conn()
        try:
            me = self._current_user(conn)

            if path == "/api/v1/auth/register":
                username = "".join(c for c in str(body.get("username", "")).strip().lower() if c.isalnum() or c == "_")
                full_name = str(body.get("fullName") or username).strip()
                email = str(body.get("email", "")).strip().lower()
                password = str(body.get("password", ""))
                role = str(body.get("role", "PERSONAL")).upper()
                if role not in VALID_ROLES or role == "SUPER_ADMIN":
                    role = "PERSONAL"
                gh = str(body.get("githubHandle", "")).strip().lstrip("@")
                if len(username) < 3 or "@" not in email or len(password) < 6:
                    return self._send_json({"error": "ইউজারনেম (৩+ অক্ষর), সঠিক ইমেইল ও পাসওয়ার্ড (৬+ অক্ষর) দিন।"}, 400)
                exists = conn.execute("SELECT 1 FROM accounts WHERE username=? OR email=?", (username, email)).fetchone()
                if exists:
                    return self._send_json({"error": "এই ইউজারনেম বা ইমেইল দিয়ে আগেই অ্যাকাউন্ট আছে!"}, 409)

                uid = f"usr_{secrets.token_hex(6)}"
                ts = now_iso()
                conn.execute("""
                    INSERT INTO accounts (id, username, full_name, email, password_hash, role, active_mode, github_handle, bio, skills,
                                          kyc_status, seller_level, is_pro_vip, connects, account_status, hold_reason, created_at)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
                """, (uid, username, full_name, email, hash_password(password), role, role, gh,
                      "অমনিওয়ার্ক এরিনার ভেরিফায়েড মেম্বার", "Web, Freelancing", "VERIFIED", "NEW", 0, 25, "ACTIVE", "", ts))
                tok = secrets.token_urlsafe(32)
                conn.execute("INSERT INTO sessions VALUES (?,?,?)", (tok, uid, ts))
                conn.execute("INSERT INTO audit_logs (action, actor, details, created_at) VALUES (?,?,?,?)",
                             ("ACCOUNT_CREATED", username, f"New {role} account registered (GitHub: @{gh or 'none'})", ts))
                conn.commit()
                new_row = conn.execute("SELECT * FROM accounts WHERE id=?", (uid,)).fetchone()
                return self._send_json({"user": row_to_user(new_row, 0), "token": tok}, 201)

            if path == "/api/v1/auth/login":
                ident = str(body.get("email", "")).strip().lower()
                pw = str(body.get("password", ""))
                row = conn.execute("SELECT * FROM accounts WHERE email=? OR username=?", (ident, ident)).fetchone()
                if not row or not verify_password(pw, row["password_hash"]):
                    return self._send_json({"error": "ইমেইল বা পাসওয়ার্ড সঠিক নয়।"}, 401)
                if row["account_status"] == "SUSPENDED":
                    return self._send_json({"error": "এই অ্যাকাউন্টটি সাসপেন্ড করা আছে।"}, 403)
                tok = secrets.token_urlsafe(32)
                conn.execute("INSERT INTO sessions VALUES (?,?,?)", (tok, row["id"], now_iso()))
                conn.commit()
                return self._send_json({"user": row_to_user(row, compute_wallet_cents(conn, row["username"])), "token": tok})

            if path == "/api/v1/auth/logout":
                auth = self.headers.get("Authorization", "")
                if auth.startswith("Bearer "):
                    conn.execute("DELETE FROM sessions WHERE token=?", (auth[7:].strip(),))
                    conn.commit()
                return self._send_json({"ok": True})

            if path == "/api/v1/accounts/profile":
                if not me:
                    return self._send_json({"error": "প্রোফাইল আপডেট করতে লগইন করুন।"}, 401)
                full_name = str(body.get("fullName") or me["full_name"]).strip()
                gh = str(body.get("githubHandle", me["github_handle"])).strip().lstrip("@")
                bio = str(body.get("bio", me["bio"])).strip()
                skills = str(body.get("skills", me["skills"])).strip()
                mode = str(body.get("activeMode", me["active_mode"])).upper()
                if mode not in VALID_ROLES:
                    mode = me["active_mode"]
                conn.execute("UPDATE accounts SET full_name=?, github_handle=?, bio=?, skills=?, active_mode=? WHERE id=?",
                             (full_name, gh, bio, skills, mode, me["id"]))
                conn.commit()
                upd = conn.execute("SELECT * FROM accounts WHERE id=?", (me["id"],)).fetchone()
                return self._send_json({"ok": True, "user": row_to_user(upd, compute_wallet_cents(conn, upd["username"]))})

            if path == "/api/v1/accounts/hold":
                if not me:
                    return self._send_json({"error": "লগইন করুন।"}, 401)
                target_id = body.get("userId") or me["id"]
                if target_id != me["id"] and me["role"] != "SUPER_ADMIN":
                    return self._send_json({"error": "অন্যের অ্যাকাউন্ট হোল্ড করতে সুপার অ্যাডমিন হতে হবে।"}, 403)
                action = str(body.get("action", "PUT_HOLD")).upper()
                if action == "RELEASE_HOLD":
                    conn.execute("UPDATE accounts SET account_status='ACTIVE', hold_reason='' WHERE id=?", (target_id,))
                else:
                    reason = str(body.get("reason", "নিরাপত্তা ও পেআউট রিভিউ হোল্ড")).strip()
                    conn.execute("UPDATE accounts SET account_status='ON_HOLD', hold_reason=? WHERE id=?", (reason, target_id))
                conn.execute("INSERT INTO audit_logs (action, actor, details, created_at) VALUES (?,?,?,?)",
                             (f"ACCOUNT_{action}", me["username"], f"Target={target_id}", now_iso()))
                conn.commit()
                upd = conn.execute("SELECT * FROM accounts WHERE id=?", (target_id,)).fetchone()
                return self._send_json({"ok": True, "user": row_to_user(upd, compute_wallet_cents(conn, upd["username"]))})

            if path == "/api/v1/monetize/buy-connects":
                if not me:
                    return self._send_json({"error": "লগইন করুন।"}, 401)
                packs = {"cp_25": (25, 400), "cp_60": (60, 900), "cp_150": (150, 1900)}
                add_c, cents = packs.get(body.get("packId"), (60, 900))
                gw = str(body.get("gateway", "bKash"))
                post_balanced(conn, f"TX-CONN-{secrets.token_hex(4)}", [
                    (f"GATEWAY:{gw}", "DEBIT", cents),
                    ("OWNER_REVENUE:CONNECTS_SALES", "CREDIT", cents),
                ])
                conn.execute("UPDATE accounts SET connects = connects + ? WHERE id=?", (add_c, me["id"]))
                conn.execute("INSERT INTO monetization_events VALUES (?,?,?,?,?,?)",
                             (f"me_{secrets.token_hex(4)}", "CONNECTS_SALES", me["username"], cents, f"+{add_c} Connects pack", now_iso()))
                conn.commit()
                new_c = conn.execute("SELECT connects FROM accounts WHERE id=?", (me["id"],)).fetchone()[0]
                return self._send_json({"ok": True, "connects": new_c, "chargedUsd": cents / 100.0})

            if path == "/api/v1/monetize/buy-pro-vip":
                if not me:
                    return self._send_json({"error": "লগইন করুন।"}, 401)
                cents = 1900
                gw = str(body.get("gateway", "bKash"))
                post_balanced(conn, f"TX-VIP-{secrets.token_hex(4)}", [
                    (f"GATEWAY:{gw}", "DEBIT", cents),
                    ("OWNER_REVENUE:PRO_SUBSCRIPTIONS", "CREDIT", cents),
                ])
                conn.execute("UPDATE accounts SET is_pro_vip=1, seller_level='PRO', connects=connects+40 WHERE id=?", (me["id"],))
                conn.execute("INSERT INTO monetization_events VALUES (?,?,?,?,?,?)",
                             (f"me_{secrets.token_hex(4)}", "PRO_SUBSCRIPTIONS", me["username"], cents, "Seller Plus Pro VIP ($19/mo)", now_iso()))
                conn.commit()
                upd = conn.execute("SELECT * FROM accounts WHERE id=?", (me["id"],)).fetchone()
                return self._send_json({"ok": True, "user": row_to_user(upd, compute_wallet_cents(conn, upd["username"])), "chargedUsd": 19.0})

            return self._send_json({"error": f"Unknown POST endpoint: {path}"}, 404)
        finally:
            conn.close()


if __name__ == "__main__":
    init_db()
    print("=" * 72, flush=True)
    print(f"  OMNIWORK DEDICATED ACCOUNT & HOLD SERVER ONLINE: http://127.0.0.1:{PORT}", flush=True)
    print(f"  SQLite Database : {DB_PATH}", flush=True)
    print("  Supports: Public, Personal, Buyer, Seller, Agency + Account Hold", flush=True)
    print("=" * 72, flush=True)
    ThreadingHTTPServer((HOST, PORT), OmniAccountHandler).serve_forever()
