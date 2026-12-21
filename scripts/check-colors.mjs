// Fails when a storefront component uses a fixed colour instead of the theme (see src/app/globals.css).
//   node scripts/check-colors.mjs
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = join(import.meta.dirname, "..");
const dirs = ["src/components", "src/app/[lang]"];
const files = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.tsx$/.test(f)) files.push(p);
  }
};
dirs.forEach((d) => walk(join(root, d)));

const rules = [
  [/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/, "hex colour"],
  [/\b(bg|text|border|from|to|via|ring|fill|stroke)-(gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/, "Tailwind palette colour"],
  [/\b(bg|text|border)-black\b/, "black"],
];
let found = 0;
for (const f of files) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    if (/check-colors: ok|aria-|href=|https?:\/\//.test(line) && !/className/.test(line)) return;
    for (const [re, what] of rules) {
      const m = line.match(re);
      if (m && !line.includes("check-colors: ok")) {
        console.log(`${relative(root, f)}:${i + 1}  ${what}: ${m[0]}`);
        found++;
      }
    }
  });
}
console.log(found ? `\n${found} fixed colour(s). Use theme colours (ink, brand, herb, gold…) instead.` : "Colours OK: every storefront colour comes from the theme");
process.exit(found ? 1 : 0);
