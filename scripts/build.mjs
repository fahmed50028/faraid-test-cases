// Checks every case in cases/*.json and rebuilds the two flat files.
// Run from the repository root:  node scripts/build.mjs
// Needs Node.js 18 or newer. No packages to install.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const SUNNI = ["hanafi", "maliki", "shafii", "hanbali"];
const SCHOOLS = [...SUNNI, "jafari"];
const FIELDS = ["id", "title", "source", "madhabs", "heirs", "expected", "awl", "radd", "overrides", "input", "notes"];
const FRACTION = /^(0|1|[1-9]\d*\/[1-9]\d*)$/;

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const reduced = (s) => {
  if (!s.includes("/")) return true;
  const [n, d] = s.split("/").map(Number);
  return n < d && gcd(n, d) === 1;
};

const problems = [];
const ids = new Set();
const rows = [];
let caseCount = 0;

for (const file of readdirSync("cases").filter((f) => f.endsWith(".json")).sort()) {
  const group = file.replace(/^\d+-/, "").replace(/\.json$/, "");
  for (const c of JSON.parse(readFileSync(`cases/${file}`, "utf8"))) {
    caseCount++;
    const bad = (why) => problems.push(`${file} ${c.id ?? "(no id)"}: ${why}`);
    for (const k of Object.keys(c)) if (!FIELDS.includes(k)) bad(`unknown field "${k}"`);
    for (const k of ["id", "title", "source"]) if (typeof c[k] !== "string" || !c[k].trim()) bad(`missing ${k}`);
    if (ids.has(c.id)) bad("id used twice");
    ids.add(c.id);
    const heirs = Object.entries(c.heirs ?? {});
    if (!heirs.length) bad("no heirs");
    for (const [h, n] of heirs) if (!Number.isInteger(n) || n < 1) bad(`heir count for ${h} is not a whole number above 0`);
    const schools = c.madhabs ?? SUNNI;
    for (const s of [...schools, ...Object.keys(c.overrides ?? {})]) if (!SCHOOLS.includes(s)) bad(`unknown school "${s}"`);
    for (const s of Object.keys(c.overrides ?? {})) if (!schools.includes(s)) bad(`override for ${s}, which the case does not cover`);

    for (const school of schools) {
      const o = c.overrides?.[school] ?? {};
      const expected = { ...c.expected, ...(o.expected ?? {}) };
      for (const [h, share] of Object.entries(expected)) {
        if (!(h in c.heirs)) bad(`${school}: expected share for ${h}, who is not among the heirs`);
        if (typeof share !== "string" || !FRACTION.test(share) || !reduced(share)) bad(`${school}: share "${share}" for ${h} is not a reduced fraction`);
      }
      const row = { id: c.id, group, school, title: c.title, heirs: c.heirs, expected, source: c.source };
      const awl = o.awl ?? c.awl;
      const radd = o.radd ?? c.radd;
      if (awl !== undefined) row.awl = awl;
      if (radd !== undefined) row.radd = radd;
      if (c.input) row.options = c.input;
      if (c.notes) row.notes = c.notes;
      rows.push(row);
    }
  }
}

if (problems.length) {
  console.error(`${problems.length} problem(s):\n${problems.join("\n")}`);
  process.exit(1);
}

const pairs = (o) => Object.entries(o).map(([k, v]) => `${k}=${v}`).join("; ");
const cell = (v) => (v === undefined ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const header = ["id", "group", "school", "title", "heirs", "expected", "awl", "radd", "options", "source", "notes"];
const csv = [header.join(",")].concat(
  rows.map((r) => [r.id, r.group, r.school, r.title, pairs(r.heirs), pairs(r.expected), r.awl, r.radd, r.options ? pairs(r.options) : undefined, r.source, r.notes].map(cell).join(",")),
);

writeFileSync("cases-by-school.jsonl", rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
// The byte order mark lets Excel read the non-English letters in the titles.
writeFileSync("cases-by-school.csv", "\uFEFF" + csv.join("\r\n") + "\r\n");
console.log(`${caseCount} cases, ${rows.length} rows (one per case and school). No problems found.`);
