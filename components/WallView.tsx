'use client';

import Link from '@/components/Link';
import { useEffect, useState } from 'react';
import { rememberWall, tileAnchor } from './cameFrom';
import CoverImage from './CoverImage';
import WallIdField from './WallIdField';
import { rich, useT } from './i18n';
import type { Translate } from '@/lib/i18n/translate';
import { postJson, useMyWalls } from './useMyWalls';
import { coverUrlFor } from '@/lib/coverurl';
import { editHref } from '@/lib/walls/edit';
import { MIN_SHOWCASE_TILES, tileCoverId, UNSAVED_HOURS, visibleTiles, type PublicWall, type WallOp } from '@/lib/walls/model';
import { coverHref } from '@/lib/coverlink';
import { reportMail } from '@/lib/walls/reportmail';

/**
 * A reader's wall (ROADMAP 5.13a). A cover wall like every other on the site
 * — no frames (Julian, 2026-09-28: „das soll nicht wie individuell geframte
 * cover aussehen, mache hier eine klassische cover wall“). Everyone sees the
 * same wall; its owner, the browser whose visitor id made it (E22), gets
 * "Edit collection" into the editor (5.13m) — no tools on the wall itself
 * (Julian, 2026-09-29) — and keeps, shows and withdraws it here.
 */
export default function WallView({ initial, contact }: { initial: PublicWall; /** Where a report by e-mail goes; the imprint is server only. */ contact: string }) {
  const [wall, setWall] = useState(initial);
  const [canEdit, setCanEdit] = useState(false);
  const [note, setNote] = useState('');
  const { me, setMe } = useMyWalls();
  const t = useT();

  // Whether this browser owns the wall is the server's answer, asked once a visitor id is known.
  const visitor = me.visitor;
  useEffect(() => {
    if (!visitor) return;
    fetch(`/api/walls/${initial.id}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { wall: PublicWall; canEdit: boolean } | null) => {
        if (!d) return;
        setWall(d.wall);
        setCanEdit(d.canEdit);
      })
      .catch(() => {});
  }, [initial.id, visitor]);

  async function send(ops: WallOp[]) {
    try {
      const d = await postJson<{ wall: PublicWall }>(`/api/walls/${wall.id}`, { ops });
      setWall(d.wall);
      setMe((m) => ({ ...m, walls: m.walls.map((w) => (w.id === d.wall.id ? d.wall : w)) }));
      setNote('');
    } catch (err) {
      setNote(err instanceof Error ? err.message : t('That did not work.'));
    }
  }

  // Logged out on this page: the tools go with the ID.
  const editable = canEdit && !!me.visitor;
  const others = me.walls.filter((w) => w.id !== wall.id);
  const tiles = visibleTiles(wall.tiles);

  return (
    <>
      {/*
        A collection is a try until its owner saves it (5.13j): tries expire by
        themselves, so six random covers someone looked at once do not pile up.
      */}
      {editable && wall.unsaved && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-accent/50 bg-surface p-4" role="status">
          <p className="text-sm text-ink-2">
            <strong className="font-medium text-ink">{t('Not saved yet.')}</strong> {t('Collections nobody keeps are deleted after {days} days.', { days: UNSAVED_HOURS / 24 })}
          </p>
          <button type="button" onClick={() => send([{ op: 'save' }])} className="rounded-full bg-ink px-4 py-1.5 text-sm text-bg transition-colors hover:bg-accent">
            {t('Keep it')}
          </button>
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl leading-tight text-ink sm:text-4xl">{wall.title}</h1>
        <div className="flex flex-wrap gap-2">
          {/* Into Arrange, not Add covers: the wall is what one came from (Julian, 2026-09-29). An empty collection still opens on Add covers below. */}
          {editable && (
            <Link href={editHref(wall.id, { mode: 'arrange' })} className="rounded-full bg-accent px-4 py-1 text-sm text-on-accent transition-opacity hover:opacity-90">
              {t('Edit collection')}
            </Link>
          )}
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(`${location.origin}/c/${wall.id}`).then(() => setNote(t('Link copied.')))}
            className="rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink-2 hover:border-accent hover:text-accent"
          >
            {t('Copy link')}
          </button>
        </div>
      </div>
      {wall.by && <p className="mt-2 text-sm text-ink-3">{t('by {name}', { name: wall.by })}</p>}
      {wall.intro && <p className="mt-4 max-w-2xl whitespace-pre-line text-base text-ink-2">{wall.intro}</p>}

      <p className="mt-3 text-sm text-ink-3" role="status">
        {tiles.length === 0 ? t('No covers yet.') : tiles.length === 1 ? t('1 cover.') : t('{n} covers.', { n: tiles.length })}
        {editable && ` ${t('Yours.')}`}
        {note && <span className="ml-2 text-ink-2">{note}</span>}
      </p>

      {tiles.length === 0 ? (
        <p className="mt-8 text-sm text-ink-2">
          {editable ? (
            <Link href={editHref(wall.id)} className="text-accent underline decoration-line underline-offset-4 hover:decoration-accent">
              {t('Add covers in the editor')}
            </Link>
          ) : (
            t('This collection is empty.')
          )}
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 xl:grid-cols-5">
          {tiles.map((tile) => {
            const src = coverUrlFor(tileCoverId(tile), 'M');
            const label = tile.author ? t('{title} by {author}', { title: tile.title, author: tile.author }) : tile.title;
            return (
              <li key={tile.coverId} id={tileAnchor(tile.workId, tile.coverId)} className="scroll-mt-24">
                <Link
                  href={coverHref(tile.workId, tileCoverId(tile))}
                  title={label}
                  onClick={() => rememberWall({ href: `/c/${wall.id}#${tileAnchor(tile.workId, tile.coverId)}`, title: wall.title, workId: tile.workId })}
                  className="cover-shadow relative block aspect-[2/3] overflow-hidden rounded-card bg-surface-2 transition-transform duration-300 ease-out hover:-translate-y-1">
                  {src && <CoverImage src={src} alt={label} sizes="(max-width: 640px) 33vw, (max-width: 1280px) 25vw, 20vw" />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {editable && <Showcase wall={wall} onSend={send} t={t} />}
      {!editable && <Report id={wall.id} shown={wall.showcase === 'shown'} contact={contact} t={t} />}

      {others.length > 0 && (
        <nav className="mt-12" aria-label={t('Your other collections')}>
          <h2 className="text-xl leading-snug text-ink">{t('Your other collections')}</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {others.map((w) => (
              <li key={w.id}>
                <Link href={editHref(w.id)} className="inline-block rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink-2 hover:border-accent hover:text-accent">
                  {w.title} <span className="text-ink-3">{w.tiles.length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {me.visitor && <WallIdField me={me} onChange={setMe} />}
    </>
  );
}

/**
 * Showing the wall among readers' walls (ROADMAP 5.13d): at once, without a
 * review (Julian, 2026-09-28). A wall Julian took down stays down.
 */
function Showcase({ wall, onSend, t }: { wall: PublicWall; onSend: (ops: WallOp[]) => void; t: Translate }) {
  const short = wall.tiles.length < MIN_SHOWCASE_TILES;
  const unsaved = !!wall.unsaved;
  return (
    <section className="mt-10" aria-labelledby="showcase">
      <h2 id="showcase" className="text-sm font-medium text-ink">{t('Show it to others')}</h2>
      {!wall.showcase && (
        <>
          <p className="mt-1 text-sm text-ink-2">
            {rich(t('Put this collection on {readers}, with its title and your lines. Much-visited ones also stand among our own collections.'), {
              readers: <Link href="/collections/readers" className="underline underline-offset-2 hover:text-accent">{t('Collections by readers')}</Link>,
            })}
          </p>
          <button
            type="button"
            disabled={short || unsaved}
            onClick={() => onSend([{ op: 'submit' }])}
            className="mt-3 rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink-2 hover:border-accent hover:text-accent disabled:opacity-40"
          >
            {t('Show it')}
          </button>
          {unsaved ? (
            <p className="mt-1 text-xs text-ink-3">{t('Keep the collection first.')}</p>
          ) : (
            short && <p className="mt-1 text-xs text-ink-3">{t('Add a cover first.')}</p>
          )}
        </>
      )}
      {wall.showcase === 'shown' && (
        <p className="mt-1 text-sm text-ink-2">
          {rich(t('Shown on {readers}.'), { readers: <Link href="/collections/readers" className="underline underline-offset-2 hover:text-accent">{t('Collections by readers')}</Link> })}{' '}
          <button type="button" className="underline underline-offset-2 hover:text-accent" onClick={() => onSend([{ op: 'withdraw' }])}>{t('Stop showing it')}</button>
        </p>
      )}
      {wall.showcase === 'hidden' && (
        <p className="mt-1 text-sm text-ink-2">
          {wall.hiddenBy === 'reports'
            ? t('Several readers reported this collection, so it is off Collections by readers until we have looked at it.')
            : t('We took this collection down from Collections by readers.')}{' '}
          {t('The link still works for you and anyone you share it with.')}
        </p>
      )}
    </section>
  );
}

/**
 * Two ways to report. The button counts once per browser with a collection of
 * its own (2.20) and only for a collection on the readers' page. The e-mail is
 * open to anyone, on every collection a link reaches, and carries what Art. 16
 * DSA asks a notice to hold: address, reason, name, good faith (ROADMAP 4.14).
 */
function Report({ id, shown, contact, t }: { id: string; shown: boolean; contact: string; t: Translate }) {
  const [done, setDone] = useState<string | null>(null);
  return (
    <p className="mt-10 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-3">
      {done && <span role="status">{done}</span>}
      {shown && !done && (
        <button
          type="button"
          className="underline underline-offset-2 hover:text-accent"
          onClick={() =>
            fetch(`/api/walls/${id}/report`, { method: 'POST' })
              // 403: this browser has no collection of its own, and reports count once per browser (2.20).
              .then((r) =>
                setDone(
                  r.ok
                    ? t('Thank you — we will have a look.')
                    : r.status === 403
                      ? t('The one-click report works only in a browser that has made a collection here. Please use the e-mail link.')
                      : t('That did not go through.'),
                ),
              )
              .catch(() => setDone(t('That did not go through.')))
          }
        >
          {t('Report this collection')}
        </button>
      )}
      <a href={reportMail(contact, id, t)} className="underline underline-offset-2 hover:text-accent">{t('Report illegal content by e-mail')}</a>
      <Link href="/contact#collections" className="underline underline-offset-2 hover:text-accent">{t('Rules for collections')}</Link>
    </p>
  );
}
