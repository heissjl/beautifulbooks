/**
 * What the ISBN agency's range table (via `isbn3`) tells us about the
 * editions in the recorded fixtures, beyond the hyphens the site already
 * shows (6.61). No network: reads lib/__fixtures__/<work>/openlibrary-editions*.json.
 *
 *   npx tsx lab/isbn-ranges/measure.ts
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ISBN from 'isbn3';
import { cleanIsbn, registrationArea, searchablePublisher, toIsoLanguage } from '../../lib/normalize';

interface OlEdition { key: string; isbn_13?: string[]; isbn_10?: string[]; publishers?: string[]; languages?: { key: string }[]; covers?: number[] }

const root = join(__dirname, '../../lib/__fixtures__');
const byWork = new Map<string, Map<string, OlEdition>>();
for (const work of readdirSync(root)) {
  let files: string[];
  try { files = readdirSync(join(root, work)).filter(f => f.startsWith('openlibrary-editions')); } catch { continue; }
  const m = byWork.get(work) ?? new Map<string, OlEdition>();
  for (const f of files) for (const e of JSON.parse(readFileSync(join(root, work, f), 'utf8')).entries as OlEdition[]) m.set(e.key, e);
  if (m.size) byWork.set(work, m);
}

// Group languages that are languages, for the language cross-check.
const GROUP_LANG: Record<string, string> = { 'English language': 'en', 'French language': 'fr', 'German language': 'de' };

let editions = 0, withIsbn = 0, strings = 0;
const bad: { work: string; raw: string; why: string; fix?: string }[] = [];
let handUnnamed = 0, handUnnamedButAgencyNames = 0, handNamed = 0;
const unnamedExamples = new Map<string, number>();
let langBoth = 0, langAgree = 0, langNoOl = 0;
const disagree = new Map<string, number>();
// publisher prefix → names; name → prefixes
const prefixNames = new Map<string, Map<string, number>>();
const nameToPrefixes = new Map<string, Set<string>>();
const perWork: { work: string; names: number; prefixes: number; editions: number }[] = [];

for (const [work, eds] of byWork) {
  const workNames = new Set<string>(), workPrefixes = new Set<string>();
  let workEds = 0;
  for (const e of eds.values()) {
    editions++; workEds++;
    const raws = [...(e.isbn_13 ?? []), ...(e.isbn_10 ?? [])];
    if (raws.length) withIsbn++;
    const seen = new Set<string>();
    for (const raw of raws) {
      strings++;
      const p0 = ISBN.parse(raw);
      const p = p0 && ISBN.parse(p0.isbn13);
      if (!p0 || !p) {
        const c = cleanIsbn(raw) ?? '';
        const a = ISBN.audit(raw);
        const why = !/^(\d{9}[\dX]|\d{13})$/i.test(c) ? 'not 10/13 digits'
          : a.validIsbn ? 'checksum ok, range unassigned' : 'check digit wrong';
        bad.push({ work, raw, why, fix: a.clues[0]?.candidate });
        continue;
      }
      if (seen.has(p.isbn13)) continue;
      seen.add(p.isbn13);
      const hand = registrationArea(p.isbn13);
      if (hand?.place) handNamed++;
      else { handUnnamed++; if (p.groupname) { handUnnamedButAgencyNames++; unnamedExamples.set(`${p.prefix}-${p.group} ${p.groupname}`, (unnamedExamples.get(`${p.prefix}-${p.group} ${p.groupname}`) ?? 0) + 1); } }
      const reg = `${p.prefix}-${p.group}-${p.publisher}`;
      const name = searchablePublisher(e.publishers?.[0])?.toLowerCase();
      workPrefixes.add(reg);
      if (name) {
        workNames.add(name);
        const pm = prefixNames.get(reg) ?? new Map<string, number>();
        pm.set(name, (pm.get(name) ?? 0) + 1); prefixNames.set(reg, pm);
        const np = nameToPrefixes.get(name) ?? new Set<string>(); np.add(reg); nameToPrefixes.set(name, np);
      }
      const gl = GROUP_LANG[p.groupname];
      const ol = toIsoLanguage(e.languages?.[0]?.key.split('/').pop());
      if (gl) {
        if (ol) { langBoth++; if (ol === gl) langAgree++; else disagree.set(`${gl}→${ol}`, (disagree.get(`${gl}→${ol}`) ?? 0) + 1); }
        else langNoOl++;
      }
    }
  }
  perWork.push({ work, names: workNames.size, prefixes: workPrefixes.size, editions: workEds });
}

const pct = (a: number, b: number) => `${a}/${b} (${b ? Math.round((100 * a) / b) : 0} %)`;
console.log(`editions ${editions}, with ISBN ${withIsbn}, ISBN strings ${strings}`);
console.log(`\nINVALID: ${bad.length}`);
for (const b of bad) console.log(`  ${b.work}  ${b.raw}  ${b.why}${b.fix ? `  → audit suggests ${b.fix}` : ''}`);
console.log(`\nHAND TABLE (registrationArea) names the place: ${pct(handNamed, handNamed + handUnnamed)}; unnamed but the agency names the group: ${handUnnamedButAgencyNames}`);
for (const [k, n] of [...unnamedExamples].sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log(`  ${n}× ${k}`);
console.log(`\nLANGUAGE: group is a language area and OL has a language: agree ${pct(langAgree, langBoth)}; disagreements ${JSON.stringify(Object.fromEntries(disagree))}; language-area ISBN without OL language: ${langNoOl}`);
const multi = [...prefixNames].filter(([, m]) => m.size > 1).sort((a, b) => b[1].size - a[1].size);
console.log(`\nPUBLISHER PREFIXES: ${prefixNames.size} prefixes with a name; ${multi.length} carry more than one name string`);
for (const [k, m] of multi.slice(0, 12)) console.log(`  ${ISBN.hyphenate(k.replace(/-/g, '').padEnd(12, '0') + '0') ? k : k}  ${[...m].map(([n, c]) => `${n}×${c}`).join(' | ')}`);
const split = [...nameToPrefixes].filter(([, s]) => s.size > 1).sort((a, b) => b[1].size - a[1].size);
console.log(`\nNAMES ON MORE THAN ONE PREFIX: ${split.length} of ${nameToPrefixes.size}`);
for (const [n, s] of split.slice(0, 10)) console.log(`  ${n}: ${[...s].join(', ')}`);
console.log('\nPER WORK (distinct publisher names vs distinct registrant prefixes):');
for (const w of perWork) console.log(`  ${w.work}: ${w.editions} editions, ${w.names} names, ${w.prefixes} prefixes`);

const SELF = /^(independently published|createspace\b.*|lulu(\s+press)?\b.*|kindle direct\b.*|amazon digital\b.*|books on demand\b.*)$/i;
let selfEds = 0; const selfPrefixes = new Set<string>();
const parent = new Map<string, string>();
const find = (x: string): string => { const p = parent.get(x) ?? x; if (p === x) return x; const r = find(p); parent.set(x, r); return r; };
for (const [reg, m] of prefixNames) {
  const names = [...m.keys()];
  if (names.some(n => SELF.test(n))) { selfPrefixes.add(reg); selfEds += [...m.values()].reduce((a, b) => a + b, 0); continue; }
  for (const n of names.slice(1)) parent.set(find(n), find(names[0]));
}
const allNames = [...nameToPrefixes.keys()].filter(n => !SELF.test(n));
const clusters = new Set(allNames.map(find));
console.log(`\nSELF-PUBLISHED: ${selfPrefixes.size} prefixes for ${selfEds} ISBNs`);
console.log(`NAME CLUSTERS via shared prefix: ${allNames.length} names → ${clusters.size} houses`);
const groups = new Map<string, string[]>();
for (const n of allNames) { const r = find(n); groups.set(r, [...(groups.get(r) ?? []), n]); }
for (const g of [...groups.values()].filter(g => g.length > 1).sort((a, b) => b.length - a.length)) console.log('  ' + g.join(' | '));
