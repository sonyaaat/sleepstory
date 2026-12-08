"""Counts the post's words the way the PO3 guide does: body text only, no captions, figures or red to-edit notes.
Usage: python3 scripts/word-count.py <dumped-dom.html>"""
import re, sys
from html.parser import HTMLParser

SECTIONS = ["problem", "stakeholders", "inquiry", "ideas", "iteration", "evaluation", "reflection"]

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.stack = []; s.section = None; s.counts = {k: [] for k in SECTIONS}
    def handle_starttag(s, tag, attrs):
        a = dict(attrs)
        if tag in ("img", "br", "input", "meta", "link", "path", "circle"): return
        flags = set()
        if a.get("data-section") in SECTIONS: s.section = a["data-section"]
        if "data-prose" in a: flags.add("prose")
        if "data-figure" in a or "data-todo" in a: flags.add("skip")
        s.stack.append(flags)
    def handle_endtag(s, tag):
        if tag in ("img", "br", "input", "meta", "link", "path", "circle"): return
        if s.stack: s.stack.pop()
    def handle_data(s, d):
        if not s.section: return
        f = set().union(*s.stack) if s.stack else set()
        if "prose" in f and "skip" not in f:
            s.counts[s.section].append(d)

p = P(); p.feed(open(sys.argv[1], encoding="utf8").read())
total = 0
for k in SECTIONS:
    n = len([w for w in " ".join(p.counts[k]).split() if re.search(r"[A-Za-z0-9]", w)])
    total += n; print(f"{k:14} {n}")
print("TOTAL", total)
