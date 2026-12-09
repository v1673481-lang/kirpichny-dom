p = "index.html"
t = open(p, encoding="utf-8").read()
n = []

def sub(a, b, label):
    global t
    if a not in t:
        print("MISS:", label); return
    t = t.replace(a, b); n.append(label)

# 1) js class before paint: only then hide [data-reveal]
sub('<html lang="ru" data-type="service" data-radius="soft" data-ground="paper" data-buttons="solid" data-motion="layer">\n<head>',
    '<html lang="ru" data-type="service" data-radius="soft" data-ground="paper" data-buttons="solid" data-motion="layer">\n<head>\n  <script>document.documentElement.classList.add("js")</script>',
    "js class")

# 2) og meta
sub('<meta property="og:image" content="assets/img/hero-house-1000.webp">',
    '<meta property="og:image" content="assets/img/hero-house-1000.jpg">\n  <meta property="og:image:width" content="1000">\n  <meta property="og:image:height" content="668">\n  <meta property="og:locale" content="ru_RU">\n  <meta property="og:site_name" content="Кирпичный Дом">',
    "og image and locale")

# 3) drop dead data-enter attributes
sub(' id="home" data-enter', ' id="home"', "drop data-enter")

# 4) visible labels win over aria-label on contact links
sub(' aria-label="wa.me — открыть в новой вкладке"', '', "wa aria-label")
sub(' aria-label="t.me — открыть в новой вкладке"', '', "tg aria-label")

# 5) mobile-cta button carries the same dialog semantics as other triggers
sub('<button type="button" aria-label="Выбрать мессенджер" data-contact-toggle>',
    '<button type="button" aria-label="Выбрать мессенджер" data-contact-toggle aria-haspopup="dialog" aria-controls="contactPopover" aria-expanded="false">',
    "mobile cta aria")

open(p, "w", encoding="utf-8", newline="\n").write(t)
print("html patched:", ", ".join(n))
