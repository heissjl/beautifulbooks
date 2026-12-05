/**
 * Writes cover-designer credits into a collection of `data/collections.json`
 * from a checked list (Julian, 2026-12-05: „Virago: ja bitte versuchen"):
 *
 *   npx tsx lab/collections/set-designers.ts lab/collections/lists/virago-designers.json
 *
 * Each credit names the edition by ISBN and is written only onto the pick whose
 * `coverIsbn` is that ISBN — a credit describes the printing whose image is
 * shown (CLAUDE.md, 6.52). `coverArtSource` keeps the source and its quote;
 * a `withheld` entry writes `creditWithheld` and no name. The collection gets
 * `coverCredits: 'designer'`. `COLLECTIONS_FILE=<path>` redirects the write.
 */
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CollectionRecord } from '../../lib/collections';

interface Credit { title: string; isbn: string; designer?: string; quote?: string; withheld?: string }
interface List { slug: string; source: string; credits: Credit[] }

const ROOT = join(import.meta.dirname, '..', '..');
const FILE = process.env.COLLECTIONS_FILE ?? join(ROOT, 'data', 'collections.json');

function main() {
  const listPath = process.argv[2];
  if (!listPath) throw new Error('usage: npx tsx lab/collections/set-designers.ts <list.json>');
  const list = JSON.parse(readFileSync(listPath, 'utf8')) as List;
  const data = JSON.parse(readFileSync(FILE, 'utf8')) as { curatedAt?: string; collections: CollectionRecord[] };
  const c = data.collections.find(x => x.slug === list.slug);
  if (!c) throw new Error(`no collection ${list.slug}`);
  let named = 0;
  let withheld = 0;
  const missing: string[] = [];
  for (const credit of list.credits) {
    const pick = c.works.find(w => w.coverIsbn === credit.isbn);
    if (!pick) { missing.push(`${credit.title} (${credit.isbn})`); continue; }
    delete pick.coverArtists;
    delete pick.coverArtSource;
    delete pick.creditWithheld;
    if (credit.designer) {
      pick.coverArtists = [credit.designer];
      pick.coverArtSource = `${list.source} — „${credit.quote ?? ''}"`;
      named++;
    } else if (credit.withheld) {
      pick.creditWithheld = credit.withheld;
      withheld++;
    }
  }
  c.coverCredits = 'designer';
  writeFileSync(`${FILE}.tmp`, JSON.stringify(data, null, 2) + '\n');
  renameSync(`${FILE}.tmp`, FILE);
  console.log(`${list.slug}: ${named} named, ${withheld} withheld, ${missing.length} without a matching pick${missing.length ? ': ' + missing.join('; ') : ''}`);
}

main();
