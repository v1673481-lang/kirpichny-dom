// Static integrity pass for the built page.
// The CSS bundle is produced separately:  npx @tailwindcss/cli -i src/input.css -o assets/site.css --minify
// (run from this folder; it is also wired up as `npm run css`).
import fs from "node:fs";

const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("assets/site.css", "utf8");
const js = fs.readFileSync("src/main.js", "utf8");

const problems = [];

for (const m of html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)) {
  const v = m[1];
  if (/^(https?:|mailto:|tel:|data:)/.test(v)) continue;
  const f = v.split("?")[0];
  if (!fs.existsSync(f)) problems.push("missing file: " + f);
}

for (const m of html.matchAll(/srcset="([^"]+)"/g)) {
  for (const part of m[1].split(",")) {
    const f = part.trim().split(/\s+/)[0];
    if (f && !fs.existsSync(f)) problems.push("missing srcset entry: " + f);
  }
}

for (const m of html.matchAll(/href="#([^"]+)"/g)) {
  if (!html.includes(`id="${m[1]}"`)) problems.push("dangling anchor: #" + m[1]);
}

for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
  if (!/\balt=/.test(tag)) problems.push("image without alt: " + tag.slice(0, 60));
}

const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
let prev = 0;
for (const level of levels) {
  if (prev && level > prev + 1) problems.push(`heading jump h${prev} → h${level}`);
  prev = level;
}
const h1s = levels.filter((l) => l === 1).length;
if (h1s !== 1) problems.push(`expected one h1, found ${h1s}`);

if (/^\s*(import|export)\s/m.test(js)) problems.push("main.js uses ESM syntax but loads as a classic script");

const classes = new Set();
for (const m of html.matchAll(/class="([^"]+)"/g)) {
  for (const c of m[1].split(/\s+/)) if (c) classes.add(c);
}
const unstyled = [...classes].filter((c) => !css.includes("." + c) && !c.startsWith("is-"));

const words = html
  .replace(/<script[\s\S]*?<\/script>/g, " ")
  .replace(/<style[\s\S]*?<\/style>/g, " ")
  .replace(/<[^>]+>/g, " ")
  .split(/\s+/)
  .filter(Boolean).length;

console.log(`sections: ${(html.match(/<section\b/g) || []).length}`);
console.log(`headings: ${levels.length} (h1: ${h1s})`);
console.log(`images: ${(html.match(/<img\b/g) || []).length}`);
console.log(`words: ${words}`);
console.log(`classes: ${classes.size}${unstyled.length ? ", unstyled: " + unstyled.join(", ") : ""}`);
console.log(`css ${Math.round(css.length / 1024)} KB · js ${Math.round(js.length / 1024)} KB`);
console.log("");
console.log(problems.length ? "PROBLEMS:\n  " + problems.join("\n  ") : "BUILD: PASS");
if (problems.length) process.exitCode = 1;
