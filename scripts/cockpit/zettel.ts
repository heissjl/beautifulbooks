/**
 * The reply lists (Antwortzettel, ROADMAP 5.6c §5.2; .claude/skills/antwortzettel)
 * as the Cockpit's view „Antwortzettel" reads them (Julian, 2026-12-05: „Die
 * Antwortzettel für x und bsky sollen eine eigene Rubrik im Cockpit bekommen").
 *
 * The folder `docs/antwortzettel/` is git-ignored because it holds other
 * people's handles, so nothing here goes into `docs/cockpit.html`: the local
 * server reads the files per request (`/api/zettel`) and serves their pictures
 * behind the token (`/zettel-files/…`). Read only — the view writes nothing.
 *
 * A list is markdown in the skill's form (§6): `# title`, then sections; an
 * entry is a heading „X1 · @handle — …" or „B2 · …" (level 2 or 3), struck
 * through when Julian dropped it, with the bullets **Bild**, **Unterschrift**
 * and **Zweite Antwort**. Older lists vary; whatever is not found stays null
 * and the section is still shown as text.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { inline, renderBody } from './markdown';

export const ZETTEL_DIR = path.join('docs', 'antwortzettel');
export const ZETTEL_PICTURE = /\.(png|jpe?g|webp|gif)$/i;

export interface ZettelEntry {
  platform: 'x' | 'bsky';
  /** „X1", „B3". */
  label: string;
  handle: string | null;
  /** The thread being answered. */
  url: string | null;
  /** The one caption (§5), struck alternatives left out. */
  caption: string | null;
  /** The link that goes as the second reply on X, or after the caption on Bluesky. */
  second: string | null;
  /** Paths below docs/antwortzettel/ of the pictures named under **Bild** that exist. */
  pictures: string[];
  struck: boolean;
  posted: boolean;
}

export interface ZettelSection {
  level: number;
  /** Heading as HTML. */
  title: string;
  html: string;
  entry: ZettelEntry | null;
}

export interface Zettel {
  name: string;
  date: string | null;
  title: string;
  /** What stands between the title and the first section, as HTML. */
  intro: string;
  sections: ZettelSection[];
  modified: string;
}

const HEADING = /^(#{1,3})\s+(.*)$/;
const ENTRY = /^(?:~~)?\s*([XB])(\d+)\s*·/;
const THREAD = /https?:\/\/(?:x\.com|twitter\.com|bsky\.app)\/[^\s)`*>]+/;

/** Code spans of a line that are not struck through: `~~`old`~~ `new` gives new. */
function liveCode(line: string): string[] {
  return [...line.replace(/~~[^~]*~~/g, '').matchAll(/`([^`]+)`/g)].map(m => m[1].trim());
}

function bullet(lines: string[], name: RegExp): string | undefined {
  return lines.find(l => new RegExp(`^\\s*-\\s*\\*\\*${name.source}`, 'i').test(l));
}

/** Markdown of one block as HTML, with struck text and bare links. */
export function blockHtml(lines: string[]): string {
  const kept = lines.filter(l => l.trim() !== '---');
  if (!kept.some(l => l.trim())) return '';
  return renderBody(['', ...kept])
    .replace(/~~([^~]+)~~/g, '<del>$1</del>')
    .replace(/(^|[\s(]|<li>|<p>)(https?:\/\/[^\s<]+[^\s<.,;:)*])/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
}

export function parseEntry(heading: string, lines: string[], picture: (code: string) => string | null): ZettelEntry | null {
  const m = ENTRY.exec(heading.trim());
  if (!m) return null;
  const text = [heading, ...lines].join('\n');
  const thread = THREAD.exec(lines.join('\n')) ?? THREAD.exec(heading);
  const handle = /@[A-Za-z0-9_][\w.-]*[A-Za-z0-9_]/.exec(heading);
  const bild = lines.filter(l => /^\s*-\s*\*\*Bild/i.test(l));
  const pictures = [...new Set(bild.flatMap(liveCode).filter(c => ZETTEL_PICTURE.test(c)).map(picture).filter((p): p is string => !!p))];
  const caption = bullet(lines, /Unterschrift/);
  const second = bullet(lines, /Zweite Antwort/);
  return {
    platform: m[1] === 'X' ? 'x' : 'bsky',
    label: m[1] + m[2],
    handle: handle ? handle[0] : null,
    url: thread ? thread[0].replace(/[.,;:]+$/, '') : null,
    caption: caption ? liveCode(caption)[0] ?? null : null,
    second: second ? liveCode(second)[0] ?? null : null,
    pictures,
    struck: heading.trim().startsWith('~~'),
    posted: /^\s*-\s*\*\*Gepostet/im.test(text) || /postedUrl/.test(text),
  };
}

/**
 * One list. `picture` turns a file name from a **Bild** line into its path
 * below docs/antwortzettel/, or null when there is no such file.
 */
export function parseZettel(name: string, md: string, picture: (code: string) => string | null, modified = ''): Zettel {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  let title = name.replace(/\.md$/, '');
  const intro: string[] = [];
  const sections: { level: number; heading: string; lines: string[] }[] = [];
  for (const line of lines) {
    const h = HEADING.exec(line);
    if (h && h[1].length === 1 && !sections.length && title === name.replace(/\.md$/, '') && !intro.some(l => l.trim())) { title = h[2].trim(); continue; }
    if (h) { sections.push({ level: Math.max(2, h[1].length), heading: h[2].trim(), lines: [] }); continue; }
    (sections.length ? sections[sections.length - 1].lines : intro).push(line);
  }
  const date = /\d{4}-\d{2}-\d{2}/.exec(name);
  return {
    name,
    date: date ? date[0] : null,
    title: inline(title),
    intro: blockHtml(intro),
    sections: sections.map(s => ({
      level: s.level,
      title: inline(s.heading).replace(/~~([^~]+)~~/g, '<del>$1</del>'),
      html: blockHtml(s.lines),
      entry: parseEntry(s.heading, s.lines, picture),
    })),
    modified,
  };
}

/** A picture's path below `dir`, tried as written, in the list's own folder and in its date's folder. */
export function pictureResolver(dir: string, name: string, exists: (file: string) => boolean = existsSync): (code: string) => string | null {
  const base = name.replace(/\.md$/, '');
  const date = /\d{4}-\d{2}-\d{2}/.exec(name);
  const folders = ['', base, ...(date && date[0] !== base ? [date[0]] : [])];
  return code => {
    if (code.includes('..') || path.isAbsolute(code)) return null;
    for (const f of folders) {
      const rel = path.posix.join(f, code);
      if (exists(path.join(dir, rel))) return rel;
    }
    return null;
  };
}

/** The newest lists first, at most `limit`. */
export function readZettel(root: string, limit = 30): { dir: string; lists: Zettel[]; error: string | null } {
  const dir = path.join(root, ZETTEL_DIR);
  if (!existsSync(dir)) return { dir: ZETTEL_DIR, lists: [], error: `${ZETTEL_DIR} fehlt in diesem Ordner` };
  const names = readdirSync(dir).filter(n => n.endsWith('.md')).sort((a, b) => b.localeCompare(a)).slice(0, limit);
  return {
    dir: ZETTEL_DIR,
    lists: names.map(n => parseZettel(n, readFileSync(path.join(dir, n), 'utf8'), pictureResolver(dir, n), statSync(path.join(dir, n)).mtime.toISOString())),
    error: null,
  };
}

/** A request's picture path, or null when it would leave the folder or is not a picture. */
export function zettelFile(root: string, rel: string): string | null {
  let decoded: string;
  try { decoded = decodeURIComponent(rel); } catch { return null; }
  if (!ZETTEL_PICTURE.test(decoded) || decoded.includes('\0')) return null;
  const dir = path.resolve(root, ZETTEL_DIR);
  const file = path.resolve(dir, decoded);
  if (!file.startsWith(dir + path.sep)) return null;
  return existsSync(file) ? file : null;
}
