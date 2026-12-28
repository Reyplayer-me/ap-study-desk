#!/usr/bin/env python3
"""Point the four AP Study Desk sites at your proxy.

Usage (from the ap-study-desk folder):
    python3 use_proxy.py https://ap-study-desk-proxy.YOURNAME.workers.dev
"""
import json, os, sys

if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
    sys.exit("Give the Worker address, starting with https://")
base = sys.argv[1].rstrip("/") + "/v1"
for site in ["planner", "math", "physics", "chemistry"]:
    path = os.path.join(site, "agent-manifest.json")
    if not os.path.exists(path):
        print("missing:", path); continue
    manifest = json.load(open(path, encoding="utf-8"))
    router = manifest.setdefault("llm_router", {})
    router.update({"base_url": base, "publisher_funded": True, "mock": False,
                   "byok_router": "https://api.otari.ai/api/v1"})
    json.dump(manifest, open(path, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    open(path, "a").write("\n")
    print("updated:", path)
