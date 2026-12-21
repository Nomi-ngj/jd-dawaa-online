// Fails when a built-in language file is missing a UI text, or a translation lost a {placeholder}.
//   node scripts/check-i18n.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = join(import.meta.dirname, "i18n", "ui");
const en = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) Object.assign(en, JSON.parse(readFileSync(join(dir, f), "utf8")).texts);

const langs = { ur: JSON.parse(readFileSync(join(import.meta.dirname, "..", "src", "lib", "i18n", "ur.json"), "utf8")) };
const vars = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");

let problems = 0;
for (const [code, dict] of Object.entries(langs)) {
  const missing = Object.keys(en).filter((k) => !dict[k]);
  const broken = Object.keys(dict).filter((k) => en[k] !== undefined && vars(en[k]) !== vars(dict[k]));
  if (missing.length) console.log(`${code}: ${missing.length} UI text(s) missing:\n  ${missing.join("\n  ")}`);
  if (broken.length) console.log(`${code}: placeholders differ from English:\n  ${broken.join("\n  ")}`);
  problems += missing.length + broken.length;
}

// ui.ts must be generated from the JSON files (npm run i18n:ui)
const ui = readFileSync(join(import.meta.dirname, "..", "src", "lib", "i18n", "ui.ts"), "utf8");
const notInUi = Object.keys(en).filter((k) => !ui.includes(`"${k}"`) && !ui.includes(`${k}:`));
if (notInUi.length) {
  console.log(`ui.ts is out of date (${notInUi.length} keys). Run: npm run i18n:ui`);
  problems += notInUi.length;
}
console.log(problems ? `\n${problems} translation problem(s)` : `Translations OK (${Object.keys(en).length} UI keys)`);
process.exit(problems ? 1 : 0);
