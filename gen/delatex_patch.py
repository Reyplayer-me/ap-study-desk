import sys

ANCHOR = "function visibleText(s) {"
OLD_RETURN = "  return unwrapAaosa(out);\n}"
NEW_RETURN = "  return delatex(unwrapAaosa(out));\n}"

DELATEX_FN = '''
// Some models write math as LaTeX even when told not to. The site has no LaTeX
// renderer, so that shows up as raw backslashes and dollar signs. This converts the
// common LaTeX patterns to plain Unicode text before display. It is a safety net,
// not the fix: the agent's own instructions still ask it not to use LaTeX.
function delatex(s) {
  if (!s || (s.indexOf("\\\\") === -1 && s.indexOf("$") === -1)) return s;
  let out = s;
  out = out.replace(/\\$\\$([\\s\\S]*?)\\$\\$/g, (_, inner) => inner);
  out = out.replace(/\\$([^$\\n]+?)\\$/g, (_, inner) => inner);
  out = out.replace(/\\\\\\[(.*?)\\\\\\]/gs, (_, inner) => inner);
  out = out.replace(/\\\\\\((.*?)\\\\\\)/gs, (_, inner) => inner);
  const BRACE = "\\\\{([^{}]*)\\\\}";
  let prev;
  do {
    prev = out;
    out = out.replace(new RegExp(`\\\\\\\\frac${BRACE}${BRACE}`, "g"), (_, a, b) => `${a}/${b}`);
  } while (out !== prev);
  out = out.replace(new RegExp(`\\\\\\\\sqrt\\\\[(.*?)\\\\]${BRACE}`, "g"), (_, n, x) => `${n}\u221a(${x})`);
  out = out.replace(new RegExp(`\\\\\\\\sqrt${BRACE}`, "g"), (_, x) => `\u221a(${x})`);
  out = out.replace(/\\\\left|\\\\right/g, "");
  const SYMBOLS = {
    "\\\\pi": "\u03c0", "\\\\theta": "\u03b8", "\\\\alpha": "\u03b1", "\\\\beta": "\u03b2", "\\\\gamma": "\u03b3",
    "\\\\Delta": "\u0394", "\\\\delta": "\u03b4", "\\\\sum": "\u03a3", "\\\\int": "\u222b", "\\\\infty": "\u221e",
    "\\\\cdot": "\u00b7", "\\\\times": "\u00d7", "\\\\div": "\u00f7", "\\\\pm": "\u00b1", "\\\\mp": "\u2213",
    "\\\\leq": "\u2264", "\\\\le": "\u2264", "\\\\geq": "\u2265", "\\\\ge": "\u2265", "\\\\neq": "\u2260", "\\\\ne": "\u2260",
    "\\\\to": "\u2192", "\\\\rightarrow": "\u2192", "\\\\approx": "\u2248", "\\\\cdots": "\u22ef", "\\\\ldots": "\u2026",
  };
  for (const [k, v] of Object.entries(SYMBOLS)) out = out.split(k).join(v);
  const SUP = {"0":"\u2070","1":"\u00b9","2":"\u00b2","3":"\u00b3","4":"\u2074","5":"\u2075","6":"\u2076","7":"\u2077","8":"\u2078","9":"\u2079","+":"\u207a","-":"\u207b","n":"\u207f"};
  const SUB = {"0":"\u2080","1":"\u2081","2":"\u2082","3":"\u2083","4":"\u2084","5":"\u2085","6":"\u2086","7":"\u2087","8":"\u2088","9":"\u2089","+":"\u208a","-":"\u208b"};
  out = out.replace(/\\^\\{([^{}]*)\\}/g, (_, g) => [...g].map((c) => SUP[c] || c).join(""));
  out = out.replace(/\\^(-?[0-9a-zA-Z])/g, (_, g) => SUP[g] || `^${g}`);
  out = out.replace(/_\\{([^{}]*)\\}/g, (_, g) => [...g].map((c) => SUB[c] || c).join(""));
  out = out.replace(/_(-?[0-9])/g, (_, g) => SUB[g] || `_${g}`);
  out = out.replace(/\\\\(?:text|mathrm|mathbf|mathit|operatorname)\\{([^{}]*)\\}/g, (_, g) => g);
  out = out.replace(/\\\\([a-zA-Z]+)/g, (_, w) => w);
  out = out.replace(/[{}]/g, "");
  return out;
}

'''

def patch(path):
    s = open(path, encoding="utf-8").read()
    if "function delatex(" in s:
        print("already patched:", path)
        return
    assert ANCHOR in s, ("anchor missing", path)
    s = s.replace(ANCHOR, DELATEX_FN.strip("\n") + "\n\n" + ANCHOR, 1)
    assert OLD_RETURN in s, ("return anchor missing", path)
    s = s.replace(OLD_RETURN, NEW_RETURN, 1)
    open(path, "w", encoding="utf-8").write(s)
    print("patched:", path)

if __name__ == "__main__":
    for p in sys.argv[1:]:
        patch(p)
