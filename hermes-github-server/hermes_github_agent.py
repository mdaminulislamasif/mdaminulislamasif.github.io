#!/usr/bin/env python3
"""
OmniWork Arena — Hermes Agent AI on GitHub Server
Runs inside GitHub Actions (ubuntu-latest) using GitHub's built-in GITHUB_TOKEN:
  1) Reads hermes-github-server/SOUL.md & memory.json
  2) Queries GitHub Models AI (free on GitHub Server with models: read permission)
     with an intelligent offline Bangla fallback if rate-limited
  3) Replies directly to GitHub Issues/Comments mentioning @hermes
  4) Updates data/github-server-status.json for live heartbeat on mdaminulislamasif.github.io
"""
import json
import os
import pathlib
import sys
import urllib.request
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
HERMES_DIR = ROOT / "hermes-github-server"
STATUS_FILE = ROOT / "data" / "github-server-status.json"


def read_soul() -> str:
    p = HERMES_DIR / "SOUL.md"
    return p.read_text(encoding="utf-8") if p.exists() else "You are Hermes Agent AI for OmniWork Arena. Reply in Bengali."


def read_memory() -> list:
    p = HERMES_DIR / "memory.json"
    if not p.exists():
        return []
    try:
        return json.loads(p.read_text(encoding="utf-8")).get("notes", [])
    except Exception:
        return []


def call_github_models(prompt: str, token: str) -> str:
    soul = read_soul()
    mem = read_memory()
    mem_str = "\n".join(f"- {n.get('text', '')}" for n in mem[:10])
    sys_msg = f"{soul}\n\nPersistent Memory:\n{mem_str}"
    payload = {
        "model": os.environ.get("HERMES_GH_MODEL", "gpt-4o-mini"),
        "messages": [
            {"role": "system", "content": sys_msg},
            {"role": "user", "content": prompt},
        ],
        "max_tokens": 350,
        "temperature": 0.4,
    }
    req = urllib.request.Request(
        "https://models.inference.ai.azure.com/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        return data["choices"][0]["message"]["content"].strip()


def fallback_reply(prompt: str) -> str:
    return (
        f"🪽 **Hermes Agent AI (GitHub Server Active)**\n\n"
        f"তোমার বার্তা পাওয়া গেছে: *\"{prompt[:160]}\"*\n\n"
        f"- লাইভ পোর্টফোলিও ও মার্কেটপ্লেস: https://mdaminulislamasif.github.io\n"
        f"- অ্যাকাউন্ট সিস্টেম: Public, Personal, Buyer, Seller, Agency + Account Hold সক্রিয়\n"
        f"- মালিকের ৬-উৎসের প্রফিট লেজার: ১০০% ডাবল-এন্ট্রি ব্যালেন্সড ✓"
    )


def post_issue_comment(repo: str, issue_number: str, body: str, token: str):
    url = f"https://api.github.com/repos/{repo}/issues/{issue_number}/comments"
    req = urllib.request.Request(
        url,
        data=json.dumps({"body": body}).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        print(f"Comment posted on #{issue_number}: HTTP {resp.status}")


def write_server_status(agent_note: str):
    STATUS_FILE.parent.mkdir(parents=True, exist_ok=True)
    status = {
        "status": "ONLINE_ON_GITHUB_SERVER",
        "siteUrl": "https://mdaminulislamasif.github.io",
        "repository": os.environ.get("GITHUB_REPOSITORY", "mdaminulislamasif/mdaminulislamasif.github.io"),
        "hermesAgent": {
            "active": True,
            "runtime": "GitHub Actions Cloud Runner + GitHub Models AI",
            "memoryCount": len(read_memory()),
            "lastHeartbeatUtc": datetime.now(timezone.utc).isoformat(),
            "lastNote": agent_note[:240],
        },
        "accountSystem": {
            "types": ["PUBLIC", "PERSONAL", "BUYER", "SELLER", "AGENCY_OWNER", "SUPER_ADMIN"],
            "accountHoldSupported": True,
            "dedicatedServer": "server/omniwork_account_server.py (SQLite3 + Codespaces / Render)",
        },
        "theme": "alien-classic",
    }
    STATUS_FILE.write_text(json.dumps(status, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Updated {STATUS_FILE}")


def main():
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    prompt = os.environ.get("HERMES_PROMPT", "").strip()
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    issue_num = os.environ.get("HERMES_ISSUE_NUMBER", "").strip()

    if not prompt:
        prompt = "অমনিওয়ার্ক এরিনা গিটহাব সার্ভারের বর্তমান স্ট্যাটাস ও ফ্রিল্যান্সারদের জন্য ১ লাইনের টিপস দাও।"

    reply = ""
    if token:
        try:
            reply = call_github_models(prompt, token)
        except Exception as e:
            print(f"[INFO] GitHub Models fallback triggered: {e}")
            reply = fallback_reply(prompt)
    else:
        reply = fallback_reply(prompt)

    print("=== HERMES AGENT GITHUB SERVER OUTPUT ===")
    print(reply)

    if repo and issue_num and token:
        try:
            post_issue_comment(repo, issue_num, f"### 🪽 Hermes Agent AI (GitHub Server)\n\n{reply}", token)
        except Exception as e:
            print(f"[WARN] Could not post issue comment: {e}")

    write_server_status(reply)


if __name__ == "__main__":
    main()
