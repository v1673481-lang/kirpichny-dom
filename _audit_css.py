p = "src/styles.css"
c = open(p, encoding="utf-8").read()
n = []

def sub(a, b, label):
    global c
    if a not in c:
        print("MISS:", label); return
    c = c.replace(a, b); n.append(label)

# Hide [data-reveal] only when JS is present to reveal it again.
sub("[data-reveal]{opacity:0;transition:opacity .7s var(--ease)}[data-reveal].is-visible{opacity:1}",
    "html.js [data-reveal]{opacity:0;transition:opacity .7s var(--ease)}",
    "reveal gated on html.js")
sub("@media (prefers-reduced-motion:reduce){[data-reveal]{opacity:1 !important}}",
    "@media (prefers-reduced-motion:reduce){html.js [data-reveal]{opacity:1 !important;transition:none}}",
    "reduced-motion gate")
sub("@media (prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}[data-reveal]{opacity:1;transform:none}}",
    "@media (prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}html.js [data-reveal]{opacity:1 !important}}",
    "reduced-motion main block")

# Contrast bumps on dark surfaces
sub(".materials-bottom{display:flex;justify-content:center;align-items:center;gap:16px;flex-wrap:wrap;margin-top:63px;padding-top:17px;border-top:1px solid rgb(255 255 255 / .12);color:#817970;",
    ".materials-bottom{display:flex;justify-content:center;align-items:center;gap:16px;flex-wrap:wrap;margin-top:63px;padding-top:17px;border-top:1px solid rgb(255 255 255 / .12);color:#a89f93;",
    "materials-bottom contrast")
sub(".delivery-foot .wrap{min-height:43px;display:flex;align-items:center;justify-content:space-between;gap:15px;color:#8f8982;",
    ".delivery-foot .wrap{min-height:43px;display:flex;align-items:center;justify-content:space-between;gap:15px;color:#a9a197;",
    "delivery-foot contrast")

# Contrast on paper
sub(".search-help{margin-top:13px;color:#988e83;font-size:9px}",
    ".search-help{margin-top:13px;color:#7a6f63;font-size:10px}",
    "search help contrast")
sub(".form-disclaimer{margin-top:12px;color:#8b8175;font-size:10px;line-height:1.6}",
    ".form-disclaimer{margin-top:12px;color:#776c60;font-size:10px;line-height:1.6}",
    "disclaimer contrast")

# 320px safety for the hero headline
sub(".hero h1{font-size:clamp(41px,11.6vw,58px);line-height:.99",
    ".hero h1{font-size:clamp(36px,11.6vw,58px);line-height:.99",
    "mobile h1 floor")

open(p, "w", encoding="utf-8", newline="\n").write(c)
print("css patched:", ", ".join(n))
