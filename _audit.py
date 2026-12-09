from html.parser import HTMLParser
import re, sys

VOID = {"area","base","br","col","embed","hr","img","input","link","meta","source","track","wbr"}
src = open("index.html", encoding="utf-8").read()

issues = []

class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.ids = {}
        self.aria = []
        self.hidden = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids[a["id"]] = self.getpos()
        if "aria-labelledby" in a:
            self.aria.append(("labelledby", a["aria-labelledby"], self.getpos()))
        if "aria-controls" in a:
            self.aria.append(("controls", a["aria-controls"], self.getpos()))
        if tag not in VOID:
            self.stack.append((tag, self.getpos()))
    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            issues.append(f"unmatched close {tag} at {self.getpos()}")
            return
        open_tag, pos = self.stack.pop()
        if open_tag != tag:
            issues.append(f"mismatch: open <{open_tag} {pos}> closed by </{tag}> at {self.getpos()}")

p = P()
p.feed(src)
p.close()
for tag, pos in p.stack:
    issues.append(f"unclosed <{tag}> from {pos}")

ids = p.ids
for kind, ref, pos in p.aria:
    for part in ref.split():
        if part not in ids:
            issues.append(f"aria-{kind} references missing id '{part}' at {pos}")

dup = [k for k, v in ids.items() if list(ids).count(k) > 1]

print("ids:", len(ids), "open tags at EOF:", len(p.stack))
print("\n".join(issues) or "TAG BALANCE: OK")
