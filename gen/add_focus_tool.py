"""Adds the set_focus tool to planner/agent-manifest.json. Safe to run twice.
Run from the ap-study-desk folder:  python3 gen/add_focus_tool.py"""
import json
path = "planner/agent-manifest.json"
m = json.load(open(path, encoding="utf-8"))
tools = m["actions"]["agentTools"]
if "set_focus" not in tools:
    tools.insert(tools.index("set_confidence") + 1, "set_focus")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(m, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print("added set_focus")
else:
    print("already there")
