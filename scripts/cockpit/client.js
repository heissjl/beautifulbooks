/* The Cockpit's page script (ROADMAP 6.54). Renders the views from the data
   the generator embedded; talks to the local server only when the page was
   opened through it (window.COCKPIT_SERVER, injected per response, never
   written into docs/cockpit.html). */
(function () {
  'use strict';
  const D = JSON.parse(document.getElementById('cockpit-data').textContent);
  const S = window.COCKPIT_SERVER || null;
  const GH = 'https://github.com/heissjl/beautifulbooks/blob/main/';
  const LIVE = 'https://buyitscovers.com';
  const DEV = 'http://localhost:3000';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const BYNUM = Object.fromEntries(D.items.map(x => [x.num, x]));
  const stName = id => (D.statuses.find(s => s.id === id) || {}).name || id;
  const thName = id => (D.themes.find(t => t.id === id) || {}).name || id;
  const pill = st => `<span class="pill st-${st}">${esc(stName(st))}</span>`;
  const who = o => `<span class="who ${esc(o)}">${esc(o)}</span>`;
  const src = t => `<span class="src">${esc(t)}</span>`;
  const gh = (p, line) => GH + p + (line ? `?plain=1#L${line}` : '');
  const local = p => 'file://' + D.root + '/' + p;
  const fileA = (p, line) => `<a href="${esc(gh(p, line))}" target="_blank" rel="noopener"><code>${esc(p)}</code></a> <a class="small muted" href="${esc(local(p))}">lokal</a>`;
  const itemA = n => BYNUM[n] ? `<a href="#item/${esc(n)}" class="num" title="${esc(BYNUM[n].title)}">${esc(n)}</a>` : `<span class="num">${esc(n)}</span>`;
  const sortNum = (a, b) => a.num.localeCompare(b.num, undefined, { numeric: true });

  // The phone (Julian, 2026-12-05: „ich will mehr vom Handy aus arbeiten“): below 700 px the board is a list, not a wide grid.
  const NARROW = matchMedia('(max-width: 700px)');
  let view = 'home', boardMode = 'theme', boardOwner = 'alle', showDone = false, q = '';
  const toolState = {}; // id -> {running, output, exit}
  let ports = Object.assign({}, D.ports);
  let generation = null;

  /** Up, and it is this tool that listens (two lab servers share :4322): true, false, or null when another server holds the port. */
  function upState(t) {
    if (!t.port) return null;
    const l = D.listeners[t.port];
    const other = l && l.script && t.file && t.file !== 'package.json' && !l.script.includes(t.file);
    return ports[t.port] && other ? null : ports[t.port];
  }
  function matches(text) { return !q || String(text).toLowerCase().includes(q); }
  function itemMatches(x) { return matches([x.num, x.title, x.gist, x.files.join(' '), thName(x.theme)].join(' ')); }
  function topbar(title, stamp, search = true) {
    return `<div class="topbar"><div><h1>${title}</h1><div class="stamp">${stamp}</div></div>${search ? `<input class="search" id="q" placeholder="Filtern: Nummer, Titel, Datei …" value="${esc(q)}" aria-label="Filtern">` : ''}</div>`;
  }
  const when = iso => iso ? new Date(iso).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) : '';

  /* ---------------------------------------------------------------- Übersicht */
  function hintRow(h) {
    const link = h.item ? ` <a href="#item/${esc(h.item)}">${esc(h.item)} öffnen</a>` : h.view ? ` <a href="#${esc(h.view)}">ansehen</a>` : '';
    return `<div class="hint"><span class="ico ${h.level === 'act' ? '' : 'info'}">${h.level === 'act' ? '!' : 'i'}</span><div><b>${esc(h.title)}.</b> ${esc(h.text)}${link}</div></div>`;
  }
  // The last copy of the store (2.11): age, keys and size of the newest complete file; a tool link where there is none or it is old.
  function backupLine() {
    const b = D.backup;
    const start = `<a href="#tools">npm run backup</a>`;
    if (!b || !b.exists) return `<p class="small"><span class="lvl-act">Keine Kopie.</span> Der Ordner fehlt noch — ${start} legt ihn an.</p>`;
    if (!b.latest) return `<p class="small"><span class="lvl-act">Keine vollständige Kopie</span> unter ${b.files.length} Datei${b.files.length === 1 ? '' : 'en'}${b.tmp ? ` und ${b.tmp} .tmp` : ''}. ${start}.</p>`;
    const days = b.ageDays === null ? '' : b.ageDays < 1 ? 'heute' : `${Math.floor(b.ageDays)} Tag${Math.floor(b.ageDays) === 1 ? '' : 'e'} alt`;
    const old = b.ageDays !== null && b.ageDays > 7;
    return `<p class="small"><span class="${old ? 'lvl-act' : ''}">${esc(days)}</span> · ${esc(String(b.latest.keys ?? '?'))} Schlüssel · ${esc(String(b.latest.kb))} KB · <span class="mono">${esc(b.latest.name)}</span>${b.files.length > 1 ? ` · ${b.files.length} Dateien` : ''}${b.tmp ? ` · <span class="lvl-act">${b.tmp} abgebrochen (.tmp)</span>` : ''}${old ? ` · ${start}` : ''}</p>`;
  }

  function vHome() {
    const cnt = s => D.items.filter(x => x.status === s).length;
    const tiles = D.statuses.map(s => `<a class="tile" href="#board/${s.id}" style="text-decoration:none;color:inherit"><div class="n">${cnt(s.id)}</div><div class="l">${esc(s.name)}</div></a>`).join('');
    const quick = ['dev', 'lab-collections-serve', 'lab-curate-serve', 'curate-online'].map(id => D.tools.find(t => t.id === id)).filter(Boolean).map(t => {
      const up = upState(t);
      return `<span class="tag" style="padding:.2rem .5rem;font-size:.8rem"><span class="dot ${t.kind === 'online' ? 'na' : up ? 'up' : ''}" style="margin-right:.3rem"></span>${esc(t.name)} ${t.url && (up || t.kind === 'online') ? `<a href="${esc(t.url)}" target="_blank" rel="noopener">öffnen</a>` : `<a href="#tools">starten</a>`}</span>`;
    }).join('');
    const next = D.nextSteps.map(s => `<tr class="click" ${s.items[0] ? `data-item="${esc(s.items[0])}"` : ''}><td class="num">${esc(s.rank)}</td><td>${esc(s.what.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))}</td><td class="small">${esc(s.who)}</td><td class="muted small">${esc(s.effort)}</td></tr>`).join('');
    const jul = D.items.filter(x => x.status === 'julian').sort(sortNum);
    const julRows = jul.slice(0, 10).map(x => `<tr class="click" data-item="${esc(x.num)}"><td class="num">${esc(x.num)}</td><td>${esc(x.title)}</td><td class="muted small">${esc(x.assessment ? x.assessment.verdictRaw : '')}</td></tr>`).join('');
    const act = D.hints.filter(h => h.level === 'act');
    const info = D.hints.filter(h => h.level !== 'act');
    const hints = act.concat(info).slice(0, 9).map(hintRow).join('') || '<p class="muted small">Keine Widersprüche gefunden.</p>';
    const br = D.branches.filter(b => b.name !== 'main').map(b => `<tr><td class="mono small">${esc(b.name)}${b.worktree ? `<div class="muted">${esc(b.worktree)}</div>` : ''}</td><td class="small">+${b.ahead} / −${b.behind}${b.dirty ? ` · <span class="lvl-act">${b.dirty} ungespeichert</span>` : ''}<div class="muted">${esc(b.lastDate)}</div></td><td>${b.items.map(itemA).join(' ') || '<span class="muted small">—</span>'}</td></tr>`).join('');
    const themes = D.themes.map(th => {
      const xs = D.items.filter(x => x.theme === th.id);
      if (!xs.length) return '';
      const seg = D.statuses.map(s => { const k = xs.filter(x => x.status === s.id).length; return k ? `<span style="width:${k / xs.length * 100}%;background:var(--s-${s.id})" title="${esc(s.name)}: ${k}"></span>` : ''; }).join('');
      const active = xs.filter(x => x.status !== 'done' && x.status !== 'deferred').length;
      return `<a class="tile" href="#theme/${th.id}" style="text-decoration:none;color:inherit"><div style="display:flex;justify-content:space-between;gap:.5rem"><b style="font-family:ui-serif,Georgia,serif">${esc(th.name)}</b><span class="muted small">${active} aktiv · ${xs.length}</span></div><div class="themebar">${seg}</div></a>`;
    }).join('');
    const hist = D.history.slice(-6).reverse().map(h => `<tr><td class="muted small" style="white-space:nowrap">${esc(h.date)}</td><td><a href="${esc(gh('docs/history.md', h.line))}" target="_blank" rel="noopener">${esc(h.title.replace(/\*/g, ''))}</a></td><td>${h.items.map(itemA).join(' ')}</td></tr>`).join('');
    const syncAct = D.sync.rows.filter(r => r.verdicts.some(v => v.level === 'act')).length;
    return topbar('Übersicht', `erzeugt ${esc(when(D.generatedAt))} aus ROADMAP.md, docs/, lab/, app/ und git · Produktion ${esc(D.production.ref)} = <span class="mono">${esc(D.production.head)}</span>`, false) +
      (D.stand[0] ? `<p class="lede">${esc(D.stand[D.stand.length - 1].replace(/\*\*/g, ''))} ${src('ROADMAP.md › Stand')}</p>` : '') +
      `<div class="tiles">${tiles}<a class="tile" href="#sync" style="text-decoration:none;color:inherit"><div class="n ${syncAct ? 'lvl-act' : ''}">${syncAct}</div><div class="l">Sammlungen mit offener Synchronisation</div></a></div>
      <div class="box" style="margin-top:1rem;display:flex;gap:.6rem;align-items:center;flex-wrap:wrap"><b>Schnellstart</b>${quick}<a href="#tools" class="small">alle Werkzeuge</a></div>
      <div class="grid2" style="margin-top:1.2rem"><div>
        <div class="box scroll"><h2>Nächste Schritte ${src('ROADMAP.md › Nächste Schritte')}</h2><table><tr><th></th><th>Was</th><th>Wer</th><th>Aufwand</th></tr>${next}</table></div>
        <div class="box scroll" style="margin-top:1rem"><h2>Wartet auf dich ${src('Status „Wartet auf Julian“')}</h2><table>${julRows || '<tr><td class="muted">nichts</td></tr>'}</table><div class="small" style="margin-top:.4rem"><a href="#board/julian">alle ${jul.length} im Brett</a></div></div>
      </div><div>
        <div class="box"><h2>Hinweise ${src('Widersprüche zwischen den Quellen')}</h2>${hints}${D.hints.length > 9 ? `<div class="small" style="margin-top:.4rem"><a href="#hints">alle ${D.hints.length} Hinweise</a></div>` : ''}</div>
        <div class="box scroll" style="margin-top:1rem"><h2>Läuft gerade ${src('git: Branches und Worktrees')}</h2><table>${br || '<tr><td class="muted">kein Branch vor Produktion</td></tr>'}</table></div>
        <div class="box" style="margin-top:1rem"><h2>Sicherung der Redis ${src('Fußzeilen der Dateien in ' + (D.backup ? D.backup.dir : '../bb-backups'))}</h2>${backupLine()}</div>
      </div></div>
      <h2>Themen ${src('Regeln im Skript, korrigierbar mit „Thema:“ im Punkt')}</h2><div class="tiles" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">${themes}</div>
      <h2>Zuletzt ${src('docs/history.md')}</h2><div class="box scroll"><table>${hist}</table></div>`;
  }
  function vHints() {
    return topbar('Hinweise', 'Prüfungen über die Quellen hinweg — nur angezeigt, sie halten keinen Commit auf (Julian, 2026-09-25)', false) +
      `<div class="box">${D.hints.map(hintRow).join('') || '<p class="muted">Keine.</p>'}</div>`;
  }

  /* -------------------------------------------------------------------- Brett */
  function cardH(x, withTheme, withStatus) {
    const a = x.assessment;
    return `<div class="card c-${x.status}" data-item="${esc(x.num)}"><span class="num">${esc(x.num)}</span> ${esc(x.title)}
      <div class="meta">${withStatus ? pill(x.status) : ''}${who(x.owner)}${a && a.effort ? `<span class="tag">${esc(a.effort)}</span>` : ''}${x.openWaits.map(w => `<span class="tag" title="aus dem Mermaid-Graphen">wartet auf ${esc(w)}</span>`).join('')}${x.work.length ? '<span class="tag">⎇ Branch</span>' : ''}${!x.done && !a ? '<span class="tag warn">unbewertet</span>' : ''}${withTheme ? `<span class="tag">${esc(thName(x.theme))}</span>` : ''}</div></div>`;
  }
  function vBoard() {
    const filt = x => itemMatches(x) && (boardOwner === 'alle' || x.owner === boardOwner || (boardOwner === 'Julian' && x.owner === 'beide'));
    const items = D.items.filter(filt).sort(sortNum);
    let body = '';
    if (NARROW.matches) {
      // One column: a heading per theme (or status) and its cards; the status shows as a pill on each card.
      const cols = D.statuses.filter(s => showDone || s.id !== 'done');
      const groups = boardMode === 'theme'
        ? D.themes.map(th => ({ id: 'th-' + th.id, name: th.name, sub: th.hint, xs: items.filter(x => x.theme === th.id && (showDone || x.status !== 'done')), done: showDone ? 0 : items.filter(x => x.theme === th.id && x.status === 'done').length }))
        : cols.map(s => ({ id: 'st-' + s.id, name: s.name, sub: s.sub, xs: items.filter(x => x.status === s.id), done: 0 }));
      body = `<div class="lanes">${groups.filter(g => g.xs.length || g.done).map(g => `<section class="lane" id="${esc(g.id)}"><h3>${esc(g.name)} <span class="muted small">${g.xs.length}</span></h3>${g.sub ? `<div class="muted small">${esc(g.sub)}</div>` : ''}<div class="lane-cards">${g.xs.map(x => cardH(x, boardMode !== 'theme', boardMode === 'theme')).join('')}${g.done ? `<div class="collapsed" data-showdone>${g.done} erledigt ▸</div>` : ''}</div></section>`).join('')}</div>`;
    } else if (boardMode === 'theme') {
      body = `<div class="board-wrap"><div class="board"><div class="hd">Thema</div>${D.statuses.map(s => `<div class="hd">${esc(s.name)}<div class="muted" style="font-weight:400">${esc(s.sub)}</div></div>`).join('')}`;
      for (const th of D.themes) {
        const xs = items.filter(x => x.theme === th.id);
        if (!xs.length) continue;
        body += `<div class="rowh" id="th-${th.id}"><b>${esc(th.name)}</b><span class="muted small">${esc(th.hint)}</span></div>`;
        for (const s of D.statuses) {
          const cs = xs.filter(x => x.status === s.id);
          if (s.id === 'done' && !showDone) body += `<div class="cell">${cs.length ? `<div class="collapsed" data-showdone>${cs.length} erledigt ▸</div>` : ''}</div>`;
          else body += `<div class="cell">${cs.map(x => cardH(x, false)).join('')}</div>`;
        }
      }
      body += '</div></div>';
    } else {
      const cols = D.statuses.filter(s => showDone || s.id !== 'done');
      body = `<div class="board-wrap"><div class="board flat" style="grid-template-columns:repeat(${cols.length},minmax(180px,1fr))">${cols.map(s => `<div class="hd">${esc(s.name)} · ${items.filter(x => x.status === s.id).length}</div>`).join('')}` +
        cols.map(s => `<div class="cell">${items.filter(x => x.status === s.id).map(x => cardH(x, true)).join('')}</div>`).join('') + '</div></div>';
    }
    const seg = (k, vals) => `<div class="seg" data-seg="${k}">${vals.map(([v, l, on]) => `<button data-val="${v}" class="${on ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    return topbar('Brett', 'Zeilen: Thema · Spalten: Status · eine Ansicht von ROADMAP.md, kein zweiter Ort — eine Karte bewegt sich, wenn der Punkt dort geändert wird') +
      `<div class="toolbar">${seg('mode', [['theme', 'nach Thema', boardMode === 'theme'], ['flat', 'nur Spalten', boardMode === 'flat']])}
      ${seg('owner', [['alle', 'alle', boardOwner === 'alle'], ['Julian', 'Julian', boardOwner === 'Julian'], ['Claude', 'Claude', boardOwner === 'Claude']])}
      ${seg('done', [['1', 'Erledigte zeigen', showDone]])}
      <span class="muted small">Status: Branch mit Arbeit &gt; Bewertung „zurückstellen“ &gt; „entscheiden/streichen/erledigt?“ &gt; Besitzer Julian &gt; offen. „wartet auf“ aus dem Mermaid-Graphen.</span></div>${body}`;
  }

  /* ------------------------------------------------ Sammlungen & Synchronisation */
  function diffText(d) {
    if (!d) return '—';
    const p = [];
    if (d.coverChanged) p.push(`${d.coverChanged} Cover`);
    if (d.added) p.push(`+${d.added}`);
    if (d.removed) p.push(`−${d.removed}`);
    if (d.reordered) p.push('Reihenfolge');
    if (d.meta) p.push('Text');
    return p.length ? p.join(' · ') : 'gleich';
  }
  function vSync() {
    const s = D.sync, r = s.remote;
    const remoteState = r.publishRoute === 'skipped' ? `<span class="tag warn">nicht gefragt</span>` : r.drafts === null ? `<span class="tag warn">Entwürfe unbekannt</span>` : `<span class="tag ok">${r.drafts} Entwürfe gelesen</span>`;
    const pubState = r.publishRoute === 'ok' ? `<span class="tag ok">${r.content} veröffentlichte Entwürfe, ${r.switches} Schalter</span>` : r.publishRoute === 'missing' ? '<span class="tag warn">Lese-Route fehlt in Produktion</span>' : '<span class="tag warn">Schalter unbekannt</span>';
    const copies = s.copies.map(c => `<tr><td class="small">${esc(c.checkout)}${c.chosen ? ' <span class="tag ok">Arbeitsdatei</span>' : ''}</td><td class="small muted">${esc(c.mtime)}</td><td class="small">${c.sameAsProduction ? '<span class="tag ok">= Produktion</span>' : '<span class="tag warn">weicht ab</span>'}${c.dirty ? ' <span class="tag warn">nicht committet</span>' : ''}${c.unpushed ? ` <span class="tag warn">${c.unpushed} Commit(s) nicht in Produktion</span>` : ''}</td></tr>`).join('');
    const rows = s.rows.filter(x => matches(x.slug + ' ' + x.title)).map(x => {
      const drafts = x.drafts.map(d => `<div class="small"><b>${d.count}</b> · ${esc(d.by || 'ohne Namen')} · ${esc((d.updatedAt || '').slice(0, 10))}${d.importedOn ? ` · übernommen ${esc(d.importedOn)}` : ''}${d.publishedOn ? ' · veröffentlicht' : ''}<div class="muted">zur Datei: ${esc(diffText(d.vsFile))}</div></div>`).join('') || '<span class="muted small">—</span>';
      const content = x.content === 'unknown' ? '<span class="muted small">?</span>' : x.content ? `<b>${x.content.count}</b><div class="muted small">zu Prod: ${esc(diffText(x.content.vsProduction))}</div>` : '<span class="muted small">—</span>';
      const sw = x.switchValue === 'unknown' ? '<span class="muted small">?</span>' : x.switchValue === null ? '<span class="muted small">—</span>' : `<span class="tag warn">${x.switchValue ? 'an' : 'aus'}</span>`;
      const live = x.live ? `${x.live.published ? '<span class="tag ok">sichtbar</span>' : '<span class="tag">Entwurf</span>'} ${x.live.count}<div class="muted small">aus ${esc(x.live.from)}</div>` : '<span class="muted small">?</span>';
      const verdicts = x.verdicts.map(v => `<div class="hint"><span class="ico ${v.level === 'act' ? '' : v.level}">${v.level === 'act' ? '!' : v.level === 'ok' ? '✓' : 'i'}</span><div class="small">${esc(v.text)}</div></div>`).join('');
      return `<tr><td><b class="mono small">/${esc(x.slug)}</b><div class="small">${esc(x.title)}</div></td>
        <td class="small">${x.production ? `${x.production.count} · ${x.production.published ? 'veröff.' : 'Entwurf'}` : '<span class="muted">—</span>'}</td>
        <td class="small">${x.local ? `${x.local.count} · ${x.local.published ? 'veröff.' : 'Entwurf'}<div class="muted">zu Prod: ${esc(diffText(x.local.vsProduction))}</div>` : '<span class="muted">—</span>'}</td>
        <td class="d">${drafts}</td><td>${content}</td><td>${sw}</td><td>${live}</td><td class="v">${verdicts}</td></tr>`;
    }).join('');
    const lists = s.lists.map(l => `<tr><td class="small">${fileA(l.file)}</td><td class="small">${l.slug ? '/' + esc(l.slug) : '—'}<div class="muted">${esc(l.slugSource)}</div></td><td class="small">${l.entries}</td><td class="small">${l.skipped}</td></tr>`).join('');
    return topbar('Sammlungen &amp; Synchronisation', 'Vier Ebenen je Sammlung: Datei in Produktion und auf dieser Maschine, Online-Entwürfe, veröffentlichte Entwürfe und Schalter im Redis, Reihenlisten. Unbekanntes heißt „?“, nie „leer“.') +
      `<div class="grid2" style="margin-top:.6rem"><div class="box scroll"><h3>Datei <code>data/collections.json</code> ${src('git + Dateisystem')}</h3>
        <div class="small">Produktion (${esc(D.production.ref)}): ${s.productionFile.count ?? '?'} Sammlungen · zuletzt geändert ${esc(s.productionFile.lastChange || '?')}</div>
        <table style="margin-top:.4rem"><tr><th>Kopie</th><th>geändert</th><th>Stand</th></tr>${copies}</table>
        <div class="small muted" style="margin-top:.4rem">Die Arbeitsdatei ist die zuletzt geschriebene Kopie: die Sammlungs-App und die Skripte schreiben in den Ordner, aus dem sie gestartet wurden.</div></div>
      <div class="box"><h3>Produktion ${src('GET /api/curate/drafts, GET /api/curate/publish')}</h3>
        <div class="small">gelesen ${esc(when(r.at))} von ${esc(r.origin)} ${remoteState} ${pubState}</div>
        ${r.notes.map(n => `<div class="hint"><span class="ico info">i</span><div class="small">${esc(n)}</div></div>`).join('')}
        <div class="small muted" style="margin-top:.4rem">Einmal je Erzeugung, nie in einer Schleife (Bot-Schutz von Vercel). ${S ? '' : 'Neu lesen geht nur über <code>npm run cockpit</code>.'}</div>
        ${S ? '<div class="btnrow" style="margin-top:.5rem"><button class="btn" data-refresh-remote>Produktion neu lesen</button></div>' : ''}</div></div>
      <h2>Je Sammlung</h2>
      <div class="box scroll sync"><table><tr><th>Sammlung</th><th>Datei Prod</th><th>Datei lokal</th><th>Online-Entwürfe</th><th>veröff. Entwurf</th><th>Schalter</th><th>auf der Seite</th><th>Urteil</th></tr>${rows}</table></div>
      <h2>Reihenlisten ${src('lab/collections/lists/*.json')}</h2>
      <div class="box scroll"><table><tr><th>Liste</th><th>speist</th><th>Einträge</th><th>skip</th></tr>${lists}</table>
      <div class="small muted" style="margin-top:.4rem">Ein Neubau mit <code>from-isbns.ts</code> schreibt die Werke der Sammlung neu und behält nur Einleitung und „published“ — Handänderungen und übernommene Entwürfe gehen dabei verloren.</div></div>`;
  }

  /* --------------------------------------------------------------- Werkzeuge */
  function toolCard(t) {
    const st = toolState[t.id] || {};
    const l = t.port ? D.listeners[t.port] : null;
    const other = l && l.script && t.file && t.file !== 'package.json' && !l.script.includes(t.file);
    const up = upState(t);
    const conflict = D.portConflicts.find(c => c.port === t.port && t.kind === 'server');
    const dot = t.kind === 'online' ? '<span class="dot na" title="online, nicht geprüft"></span>' : t.kind === 'oneshot' ? '' : `<span class="dot ${up ? 'up' : up === null ? 'na' : ''}"></span>`;
    const stText = t.kind === 'online' ? 'online · Passwort der Freunde' : t.kind === 'oneshot' ? (st.running ? 'läuft …' : st.exit != null ? `beendet (Code ${st.exit})` : 'läuft einmal und endet') : up ? `läuft auf :${t.port}${st.running ? ' (vom Cockpit gestartet)' : l ? ` aus ${l.checkout}` : ''}` : other ? `:${t.port} belegt von ${l.script} (${l.checkout})` : up === null ? `:${t.port} — Status unbekannt` : `aus · :${t.port}`;
    const canRun = S && t.argv;
    const buttons = [
      canRun && t.kind === 'server' && !up && !st.running ? `<button class="btn primary" data-start="${esc(t.id)}">Starten</button>` : '',
      canRun && t.kind === 'oneshot' && !st.running ? `<button class="btn primary" data-start="${esc(t.id)}">Ausführen</button>` : '',
      S && st.running ? `<button class="btn" data-stop="${esc(t.id)}">Beenden</button>` : '',
      t.url ? `<a class="btn" href="${esc(t.url)}" target="_blank" rel="noopener">Öffnen ↗</a>` : '',
      t.display ? `<button class="btn" data-copy="${esc(t.display)}">Kopieren</button>` : '',
    ].join('');
    return `<div class="tool"><h3>${dot}${esc(t.name)}</h3><div class="small muted">${esc(stText)}</div>
      <div class="small">${esc(t.why)}</div>
      ${t.display ? `<div class="cmd"><code>${esc(t.display)}</code></div>` : ''}
      <div class="btnrow">${buttons}${t.items.map(itemA).join(' ')}${t.warn ? `<span class="tag warn">${esc(t.warn)}</span>` : ''}${conflict ? `<span class="tag warn">Port ${conflict.port} doppelt</span>` : ''}${t.copyOnly && !t.warn ? `<span class="tag">${esc(t.copyOnly)}</span>` : ''}${t.envFromLocal ? `<span class="tag" title="aus der .env.local des Hauptordners in den Prozess, nie in die Seite">${esc(t.envFromLocal.join(', '))} aus .env.local</span>` : ''}</div>
      ${t.file ? `<div class="small">${fileA(t.file)}</div>` : ''}
      ${st.output ? `<pre class="out" data-out="${esc(t.id)}">${esc(st.output)}</pre>` : ''}</div>`;
  }
  function vTools() {
    const groups = [...new Set(D.tools.map(t => t.group))];
    const running = D.tools.filter(t => upState(t) && !t.id.endsWith('-remote'));
    return topbar('Werkzeuge', 'aus package.json und der Usage-Zeile jedes Skripts · Status: Port-Abfrage' + (S ? ', alle paar Sekunden' : ' beim Erzeugen')) +
      `<div class="box" style="margin:.6rem 0 1rem"><b>Läuft gerade:</b> ${running.map(t => `<span class="tag"><span class="dot up" style="margin-right:.3rem"></span>${esc(t.name)} :${t.port}</span>`).join(' ') || 'nichts'}
      <div class="small muted" style="margin-top:.4rem">${S ? 'Das Cockpit läuft als lokaler Server (nur 127.0.0.1, mit Token): „Starten“ und „Ausführen“ starten nur Befehle aus diesem Katalog, „Beenden“ nur, was das Cockpit selbst gestartet hat.' : 'Als Datei geöffnet: nur Kopieren und Öffnen. Mit <code>npm run cockpit</code> kommen Starten, Beenden und die Ausgabe dazu.'}</div></div>` +
      groups.map(g => {
        const rows = D.tools.filter(t => t.group === g && matches(t.name + ' ' + t.why + ' ' + t.display));
        return rows.length ? `<h2>${esc(g)}</h2><div class="toolgrid">${rows.map(toolCard).join('')}</div>` : '';
      }).join('');
  }

  /* ------------------------------------------------- Dienste & Einstellungen */
  function vServices() {
    const yes = v => v === true ? '<span class="pill st-done">gesetzt</span>' : v === false ? '<span class="muted small">—</span>' : '<span class="pill st-julian">?</span>';
    const svc = D.services.filter(x => matches(x.name + x.use)).map(x => `<tr><td><b>${esc(x.name)}</b><div class="small muted">${esc(x.kind)}</div></td><td class="small">${esc(x.use)}</td><td class="small">${esc(x.limits)}</td><td class="small">${x.code.map(c => fileA(c)).join('<br>')}<div>${x.items.map(itemA).join(' ')}</div><div class="muted">${esc(x.src)}</div></td></tr>`).join('');
    const set = D.settings.filter(r => matches(r.name + ' ' + r.what)).map(r => `<tr><td class="mono small"><b>${esc(r.name)}</b></td><td class="small">${esc(r.what)}</td>
      <td class="small">${r.secret ? (r.local ? (S ? `<span class="mono" data-secret-out="${esc(r.name)}">•••••••</span> <button class="btn" data-reveal="${esc(r.name)}">zeigen</button>` : '<span class="mono">•••••••</span> <span class="muted">nur über npm run cockpit</span>') : '<span class="muted">—</span>') : (r.local ? (S ? `<span class="mono" data-secret-out="${esc(r.name)}"></span> <button class="btn" data-reveal="${esc(r.name)}">zeigen</button>` : '<span class="muted">in .env.local</span>') : '<span class="muted">—</span>')}</td>
      <td>${yes(r.local)}</td><td>${yes(r.production)}</td><td>${yes(r.preview)}</td><td class="small">${r.readIn.map(p => fileA(p)).join('<br>')}</td></tr>`).join('');
    const checks = D.envChecks.map(c => `<div class="hint"><span class="ico ${c.level === 'act' ? '' : c.level}">${c.level === 'act' ? '!' : c.level === 'ok' ? '✓' : 'i'}</span><div class="small">${esc(c.text)}</div></div>`).join('');
    return topbar('Dienste &amp; Einstellungen', 'Variablen aus .env.example, env.X im Code, der .env.local des Hauptordners (nur Namen) und <code>vercel env ls</code> (nur Namen und Umgebungen, nie Werte)') +
      `<div class="box" style="margin:.6rem 0 1rem;border-color:var(--warn)"><b>Geheimnisse.</b> Kein Wert steht in dieser Datei. „zeigen“ holt ihn beim lokalen Server (nur 127.0.0.1, mit Token) aus der <code>.env.local</code> des Hauptordners. Werte aus Vercel werden nie gelesen.</div>
      <h2>Dienste ${src('scripts/cockpit/services.ts, belegt in CLAUDE.md und SPEC')}</h2><div class="box scroll"><table><tr><th>Dienst</th><th>wofür</th><th>Grenzen</th><th>Code · Punkte · Quelle</th></tr>${svc}</table></div>
      <h2>Variablen und Schalter</h2><div class="box scroll"><table><tr><th>Name</th><th>was es tut (.env.example)</th><th>Wert</th><th>lokal</th><th>Prod</th><th>Preview</th><th>gelesen in</th></tr>${set}</table>
      <div class="small muted" style="margin-top:.4rem">„?“ heißt: nicht feststellbar (${D.vercelKnown ? '' : 'vercel env ls lief nicht; '}keine .env.local?) — nie geraten.</div></div>
      <h2>Prüfungen ohne Wert</h2><div class="box">${checks}</div>`;
  }

  /* --------------------------------------------------------------- Funktionen */
  function vFeatures() {
    return topbar('Funktionen', `aus docs/features.md (Stand-Zeile ${esc(D.features.stand || '?')}, jüngste Zeile ${esc(D.features.latest || '?')})`) +
      D.features.sections.map(sec => {
        const rows = sec.rows.filter(r => matches([r.feature, r.roadmap, r.code.join(' ')].join(' ')));
        if (!rows.length) return '';
        return `<h2>${esc(sec.title)}</h2><div class="box scroll"><table><tr><th>Funktion</th><th>seit</th><th>Spec</th><th>Roadmap</th><th>Code</th></tr>` +
          rows.map(r => `<tr><td class="small">${esc(r.feature.replace(/\*\*/g, ''))}</td><td class="muted small">${esc(r.since)}</td><td class="small">${esc(r.spec)}</td><td class="small">${(r.roadmap.match(/\d+\.\d+[a-z]?/g) || []).map(itemA).join(' ') || esc(r.roadmap)}</td><td class="small">${r.code.map(c => { const p = c.replace(/ .*/, ''); return /\//.test(p) ? fileA(p) : `<code>${esc(c)}</code>`; }).join('<br>')}</td></tr>`).join('') + '</table></div>';
      }).join('');
  }

  /* ------------------------------------------------------------ Website-Karte */
  function vSite() {
    const kinds = [['page', 'Seiten'], ['route', 'Weitere Routen'], ['api', 'Schnittstellen']];
    return topbar('Website-Karte', 'aus app/**/page.tsx und route.ts: Zustände aus loading.tsx, notFound(), Statuscodes; Komponenten aus den Imports; APIs aus den Aufrufen; „auch deutsch“ = Spiegel unter app/de/ (6.85)') +
      kinds.map(([k, label]) => {
        const rs = D.site.filter(r => r.kind === k && matches(r.route + ' ' + r.what + ' ' + r.components.join(' ')));
        if (!rs.length) return '';
        return `<h2>${label}</h2><div class="box scroll"><table><tr><th>Route</th><th>was</th><th>Zustände</th><th>fragt</th></tr>` +
          rs.map(r => `<tr class="click" data-route="${esc(r.route)}"><td class="mono small"><b>${esc(r.route)}</b>${r.methods.length ? `<div class="muted">${esc(r.methods.join(' '))}</div>` : ''}</td><td class="small">${esc(r.what)}${r.mirror ? ' <span class="tag">auch deutsch</span>' : ''}</td><td class="small">${r.states.map(s => `<span class="tag">${esc(s)}</span>`).join('')}</td><td class="small mono">${esc(r.apis.join(' '))}</td></tr>`).join('') + '</table></div>';
      }).join('');
  }

  /* -------------------------------------------------------------------- Lab */
  function vLab() {
    const cards = D.lab.filter(l => matches(l.name + l.gist + l.status)).map(l => `<div class="labcard" data-lab="${esc(l.name)}"><h3>lab/${esc(l.name)}/</h3><div class="small">${esc(l.gist.slice(0, 260))}</div>
      <div class="meta" style="margin-top:.45rem;display:flex;gap:.3rem;flex-wrap:wrap">${l.status ? `<span class="tag">${esc(l.status.replace(/\*\*/g, '').slice(0, 60))}</span>` : ''}${l.items.map(itemA).join(' ')}${l.port ? `<span class="tag mono">:${l.port}</span>` : ''}${l.hasReadme ? '' : '<span class="tag warn">kein README</span>'}${l.inTable ? '' : '<span class="tag warn">nicht in lab/README.md</span>'}</div></div>`).join('');
    const planned = D.labTableOnly.map(r => `<tr><td class="mono small">lab/${esc(r.folder)}/</td><td class="small">${esc(r.question)}</td><td class="small">${r.items.map(itemA).join(' ')}</td><td class="small muted">${esc(r.status)}</td></tr>`).join('');
    const ideas = D.ideas.map(i => `<tr><td class="small">${esc(i.idea.replace(/\*\*/g, ''))}</td><td class="small muted">${esc(i.uses.replace(/`/g, ''))}</td></tr>`).join('');
    return topbar('Lab', 'aus lab/*/ (Ordner, README, serve.ts-Port) und der Tabelle in lab/README.md') +
      `<h2 style="margin-top:.6rem">Experimente</h2><div class="cardgrid">${cards}</div>` +
      (planned ? `<h2>Gelistet, Ordner noch nicht angelegt</h2><div class="box scroll"><table>${planned}</table></div>` : '') +
      (ideas ? `<h2>Ideen, unbewertet ${src('ROADMAP.md › Ideen')}</h2><div class="box scroll"><table><tr><th>Idee</th><th>nutzt</th></tr>${ideas}</table></div>` : '');
  }

  /* ---------------------------------------------------------------- Artefakte */
  function vArtefacts() {
    const plans = D.plans.map(p => `<li><span>${fileA('docs/plans/' + p.file)}</span><span class="muted small" style="text-align:right">${p.open ? '<span class="tag warn">offen</span> ' : ''}${esc(p.state.replace(/\*\*/g, '').slice(0, 120))}</span></li>`).join('');
    return topbar('Artefakte', 'Steuerung, Pläne, Recherchen, Testberichte, Daten und erzeugte Ansichten — aus dem Dateisystem') +
      `<h2>Pläne ${src('docs/plans/README.md')}</h2><div class="box"><ul class="linklist">${plans}</ul></div>` +
      D.artefacts.map(g => {
        const rows = g.rows.filter(r => matches(r.name + ' ' + r.note));
        return rows.length ? `<h2>${esc(g.group)}</h2><div class="box"><ul class="linklist">${rows.map(r => `<li><span>${r.local ? `<a href="${esc(local(r.path))}"><code>${esc(r.name)}</code></a> <span class="localonly">nur lokal</span>` : fileA(r.path)}</span><span class="muted small" style="text-align:right">${esc(r.note)}</span></li>`).join('')}</ul></div>` : '';
      }).join('');
  }

  /* --------------------------------------------------------------- Identität */
  let identityFontsLoaded = false;
  function loadIdentityFonts() {
    if (identityFontsLoaded) return;
    identityFontsLoaded = true;
    const css = D.identity.fonts.map(f => `@font-face{font-family:"${f.family}";font-style:${f.style};font-weight:400;src:url(${f.url})}`).join('');
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    // Fraunces, Geist and Geist Mono were Google fonts and never lived in the
    // repository; the "before" specimens borrow them from Google when online.
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;1,9..144,500&family=Geist:wght@400&family=Geist+Mono&display=swap';
    document.head.appendChild(l);
  }
  function specimen(label, note, head, text, extra = '') {
    return `<div class="box" style="margin-bottom:.8rem"><div class="small muted" style="margin-bottom:.4rem"><b>${esc(label)}</b> · ${esc(note)}</div>
      <div style="font-family:${head.family};font-size:44px;line-height:1.1;${head.style || ''}">Judge a book <em style="color:#945138">by its covers.</em></div>
      <div style="font-family:${head.family};font-size:28px;line-height:1.2;margin-top:.3rem;${head.style || ''}">Frankenstein; or, The Modern Prometheus</div>
      <div style="font-family:${text};font-size:17px;margin-top:.5rem">Type a title and see the covers it has been printed with, by language and year. <span style="color:#746c62">Start with a classic · English 54 · German 3</span></div>${extra}</div>`;
  }
  function vIdentity() {
    loadIdentityFonts();
    const I = D.identity;
    const rows = I.decisions.filter(d => matches(Object.values(d).join(' '))).map(d => `<tr><td class="mono small">${esc(d.date)}</td><td class="small"><span class="tag">${esc(d.topic)}</span></td><td class="small">${esc(d.decision)}</td><td class="small muted">${esc(d.rejected)}</td><td class="small">${d.items.map(itemA).join(' ')}</td></tr>`).join('');
    const isbn = `<div style="font-family:'BB Jost';font-size:22px;margin-top:.6rem">ISBN ${I.isbn.runs.map(r => r.mono ? `<span style="font-family:'Geist Mono',ui-monospace,monospace">${esc(r.text)}</span>` : esc(r.text)).join('')} <span class="small muted" style="font-family:inherit">— Jost, Null und Striche aus Geist Mono; im Link bleibt ${esc(I.isbn.raw)}</span></div>`;
    const sketches = I.sketches.map(k => `<div class="box" style="text-align:center;${k.chosen ? 'outline:2px solid #945138' : ''}"><div style="background:#f4f0e8;border-radius:8px;padding:.6rem">
      <div style="width:96px;height:96px;margin:auto">${k.svg}</div></div>
      <div class="small" style="margin-top:.4rem"><b>${esc(k.label)}</b>${k.chosen ? ' <span class="tag">gewählt</span>' : ''}</div><div class="small muted">${esc(k.note)}</div></div>`).join('');
    const icon = I.iconSvg ? `<div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap">
      <div style="background:#f4f0e8;border-radius:8px;padding:.8rem;color-scheme:light"><div style="width:96px;height:96px">${I.iconSvg}</div></div>
      <div style="background:#131110;border-radius:8px;padding:.8rem;color-scheme:dark"><img alt="" width="96" height="96" src="data:image/svg+xml;utf8,${encodeURIComponent(I.iconSvg.replace('prefers-color-scheme:dark', 'min-width:0'))}"></div>
      ${I.rasterIcons.map(r => `<div class="small" style="text-align:center"><img alt="" src="${r.url}" style="width:${r.name.endsWith('.ico') ? 48 : 90}px;height:auto;image-rendering:pixelated;display:block;margin:auto"><code>${esc(r.name)}</code> <span class="muted">${r.bytes} B</span></div>`).join('')}
    </div><div class="small muted" style="margin-top:.4rem">SVG hell und dunkel (${fileA('app/icon.svg')}), dazu die Rasterfassungen auf Papiergrund (${fileA('scripts/build-icons.py')}), in der Kopfzeile ${fileA('components/BrandMark.tsx')}.</div>` : '<p class="muted">app/icon.svg fehlt.</p>';
    const tokens = I.tokens.filter(t => /^(bg|surface|surface-2|ink|ink-2|ink-3|line|accent|on-accent)$/.test(t.name)).map(t => `<tr><td class="mono small">--${esc(t.name)}</td><td><span style="display:inline-block;width:2.2rem;height:1.2rem;border-radius:4px;border:1px solid var(--line);background:${esc(t.light)};vertical-align:middle"></span> <code>${esc(t.light)}</code></td><td>${t.dark ? `<span style="display:inline-block;width:2.2rem;height:1.2rem;border-radius:4px;border:1px solid var(--line);background:${esc(t.dark)};vertical-align:middle"></span> <code>${esc(t.dark)}</code>` : '—'}</td></tr>`).join('');
    const cards = [['Website-Karte', '/opengraph-image', 'jede Seite ohne eigene Karte'], ['Werk ohne gewähltes Cover', '/book/OL450063W/opengraph-image', 'vier Cover des Buchs'], ['Ein geteiltes Cover', '/book/OL450063W/cover/ol-14705499/opengraph-image', 'dieses Cover groß']]
      .map(([t, p, n]) => `<div class="box"><div class="small"><b>${esc(t)}</b> · <span class="muted">${esc(n)}</span></div><a href="${LIVE}${p}" target="_blank" rel="noopener"><img alt="" loading="lazy" src="${LIVE}${p}" style="width:100%;border-radius:6px;margin-top:.4rem;border:1px solid var(--line)"></a></div>`).join('');
    return topbar('Identität', `aus ${'docs/identitaet.md'} §0, app/globals.css, app/icon.svg, assets/fonts, lab/xanh-spacing — Stand dieser Erzeugung`) +
      `<p class="lede">Schrift, Marke, Farben und Vorschaubilder der Seite, mit den Entscheidungen, die dahin führten, und den Fassungen davor. Begründungen und Messungen: ${fileA('docs/identitaet.md')} · ${fileA('lab/xanh-spacing/README.md')} · Roadmap ${itemA('6.61')} ${itemA('6.62')}.</p>` +
      (I.missing.length ? `<div class="hint"><span class="ico">!</span><div>Nicht gefunden: ${I.missing.map(m => `<code>${esc(m)}</code>`).join(', ')}</div></div>` : '') +
      `<h2>Entscheidungen ${src('docs/identitaet.md §0')}</h2><div class="box scroll"><table><tr><th>Datum</th><th>Thema</th><th>Entscheidung</th><th>Verworfen / vorher</th><th>Roadmap</th></tr>${rows}</table></div>` +
      `<h2>Bildmarke</h2><div class="box">${icon}</div><h3>Richtungen, die verglichen wurden</h3><div class="cardgrid">${sketches}</div>` +
      `<h2>Schrift</h2>` +
      specimen('Heute, seit 2026-09-29', 'Xanh (Xanh Mono proportional neu gesetzt) für Überschriften, Jost für alles andere', { family: "'BB Xanh'" }, "'BB Jost'", isbn) +
      specimen('2026-09-28 bis 29', 'Xanh Mono im Original, monospaced, Wortabstand −0,3 em', { family: "'BB Xanh Mono'", style: 'word-spacing:-0.3em;letter-spacing:-0.01em' }, "'BB Jost'") +
      specimen('Bis 2026-09-28', 'Fraunces und Geist — von Google Fonts geladen, nur wenn online', { family: "'Fraunces',Georgia,serif", style: 'font-weight:500' }, "'Geist',ui-sans-serif") +
      `<div class="small muted">Verworfen, nur beschrieben: Courier Prime (falsch bestimmt), die Deli-Fassung in Versalien, die Aufteilung nach Inhalt (${itemA('6.62')}).</div>` +
      `<h2>Farben ${src('app/globals.css')}</h2><div class="box scroll"><table><tr><th>Token</th><th>hell</th><th>dunkel</th></tr>${tokens}</table></div>` +
      `<h2>Vorschaubilder ${src('von der Produktion, beim Öffnen dieser Ansicht')}</h2><div class="cardgrid">${cards}</div>`;
  }

  /* ------------------------------------------------------------------ Drawers */
  function openDrawer(html) {
    $('#drawer').innerHTML = '<button class="close" id="close">Schließen ✕</button>' + html;
    $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); $('#drawer').scrollTop = 0;
  }
  function closeDrawer() { $('#drawer').classList.remove('on'); $('#scrim').classList.remove('on'); }

  function itemDrawer(n) {
    const x = BYNUM[n];
    if (!x) return;
    const a = x.assessment;
    const blocks = D.items.filter(y => y.waitsOn.includes(n));
    const hints = D.hints.filter(h => h.item === n);
    openDrawer(`<div class="crumbs">Brett › ${esc(thName(x.theme))} › ${esc(stName(x.status))}</div>
      <h1><span class="num" style="font-size:1rem">${esc(x.num)}</span> ${esc(x.title)}</h1>
      <div style="margin:.4rem 0">${pill(x.status)} ${who(x.owner)}</div>
      ${hints.map(hintRow).join('')}
      <dl class="facts">
        <dt>Phase</dt><dd>${esc(x.phase)}${x.group ? ' · ' + esc(x.group) : ''}</dd>
        <dt>Thema</dt><dd>${esc(thName(x.theme))} ${src(x.themeSource)}</dd>
        <dt>Wer</dt><dd>${esc(x.owner)} ${src(x.ownerSource)}</dd>
        <dt>Urteil</dt><dd>${esc(a ? a.verdictRaw : '—')} ${src('Bewertung')}</dd>
        <dt>Aufwand</dt><dd>${esc(a && a.effort ? a.effort : '—')}</dd>
        <dt>Warum</dt><dd>${esc(a ? a.why.replace(/\*\*/g, '') : '—')}</dd>
        <dt>Wartet auf</dt><dd>${x.waitsOn.map(w => BYNUM[w] ? `<a href="#item/${esc(w)}">${esc(w)} ${esc(BYNUM[w].title)}</a> ${pill(BYNUM[w].status)}` : esc(w)).join('<br>') || '—'} ${x.waitsOn.length ? src('Mermaid-Graph') : ''}</dd>
        <dt>Hält auf</dt><dd>${blocks.map(y => `<a href="#item/${esc(y.num)}">${esc(y.num)} ${esc(y.title)}</a>`).join('<br>') || '—'}</dd>
      </dl>
      ${x.work.map(w => `<h3>Branch ${src('git log origin/main..branch')}</h3><div class="mono small">${esc(w.branch)}</div><ul class="linklist">${w.commits.map(c => `<li><span class="small">${esc(c.subject)}</span><span class="muted small mono">${esc(c.hash)} ${esc(c.date)}</span></li>`).join('')}</ul>`).join('')}
      <h3>Dateien ${src('Pfade in Backticks im Punkt')}</h3><ul class="linklist">${x.files.map(f => `<li>${fileA(f)}</li>`).join('') || '<li class="muted">keine genannt</li>'}</ul>
      <h3>Historie ${src('docs/history.md')}</h3><ul class="linklist">${x.history.map(h => `<li><a href="${esc(gh('docs/history.md', h.line))}" target="_blank" rel="noopener">${esc(h.date)} · ${esc(h.title.replace(/\*/g, ''))}</a></li>`).join('') || '<li class="muted">noch kein Eintrag</li>'}</ul>
      ${x.plans.length ? `<h3>Plan</h3><ul class="linklist">${x.plans.map(p => `<li>${fileA('docs/plans/' + p)}</li>`).join('')}</ul>` : ''}
      <h3>Voller Text ${src('ROADMAP.md')}</h3><div class="body small">${x.bodyHtml}</div>
      <ul class="linklist"><li><a href="${esc(gh('ROADMAP.md', x.line))}" target="_blank" rel="noopener">ROADMAP.md, Zeile ${x.line}</a><span class="muted small">bearbeiten = Karte bewegen</span></li></ul>`);
  }

  function routeDrawer(route) {
    const r = D.site.find(y => y.route === route);
    if (!r) return;
    const ex = r.example;
    openDrawer(`<div class="crumbs">Website-Karte › ${esc(r.kind)}</div><h1 class="mono" style="font-size:1.2rem">${esc(r.route)}</h1>
      <p>${esc(r.what)}</p>
      <dl class="facts">
        <dt>Datei</dt><dd>${fileA(r.file)}</dd>
        <dt>Öffnen</dt><dd>${ex ? `<a href="${DEV}${esc(ex)}" target="_blank" rel="noopener">localhost:3000${esc(ex)}</a> · <a href="${LIVE}${esc(ex)}" target="_blank" rel="noopener">live</a> <span class="muted small">(live nur einmal nach einem Deploy)</span>` : '<span class="muted">braucht einen Parameter</span>'}</dd>
        <dt>Zustände</dt><dd>${r.states.map(s => `<span class="tag">${esc(s)}</span>`).join('') || '—'}</dd>
        <dt>Komponenten</dt><dd>${r.components.map(c => `<code>${esc(c)}</code>`).join(' ') || '—'}</dd>
        <dt>Fragt</dt><dd class="small mono">${esc(r.apis.join(' ')) || '—'}</dd>
        ${r.methods.length ? `<dt>Methoden</dt><dd>${esc(r.methods.join(', '))}</dd>` : ''}
      </dl>
      ${r.kind === 'page' ? `<h3>Bildschirmfoto ${src('auf Anfrage, vom Dev-Server')}</h3>${!r.shot ? '<p class="small muted">Nie automatisch: eine kalte Werkseite kostet eine Google-Anfrage aus dem Betriebskontingent, solange 0.2 offen ist.</p>' : !ex ? '<p class="small muted">Die Route braucht einen Parameter; öffne eine Beispielseite von Hand.</p>' : S ? `<div class="btnrow"><button class="btn" data-shot="${esc(ex)}" data-width="1280">1280 × 800</button><button class="btn" data-shot="${esc(ex)}" data-width="500">Telefon (500 × 900)</button></div><div class="small muted">Der Dev-Server muss auf :3000 laufen. Headless-Chrome rendert nicht schmaler als 500 px. Bilder liegen git-ignoriert unter docs/cockpit/shots/.</div><div data-shot-out></div>` : '<p class="small muted">Nur über npm run cockpit.</p>'}` : ''}`);
  }

  function labDrawer(name) {
    const l = D.lab.find(x => x.name === name);
    if (!l) return;
    const tools = D.tools.filter(t => t.file && t.file.startsWith(`lab/${name}/`));
    openDrawer(`<div class="crumbs">Lab</div><h1 class="mono">lab/${esc(name)}/</h1><p>${esc(l.gist)}</p>
      <dl class="facts"><dt>Stand</dt><dd>${esc(l.status.replace(/\*\*/g, '') || '—')} ${src('lab/README.md')}</dd>
      <dt>README</dt><dd>${l.hasReadme ? fileA(`lab/${name}/README.md`) : '<span class="tag warn">fehlt</span>'}</dd>
      <dt>Roadmap</dt><dd>${l.items.map(n => BYNUM[n] ? `<a href="#item/${esc(n)}">${esc(n)} ${esc(BYNUM[n].title)}</a> ${pill(BYNUM[n].status)}` : esc(n)).join('<br>') || '—'}</dd></dl>
      ${tools.length ? `<h3>Werkzeuge</h3><div class="toolgrid">${tools.map(toolCard).join('')}</div>` : ''}`);
  }

  /* ------------------------------------------------------------------ Wiring */

  /* ---------------------------------------------------------------- Pins (docs/pins/queue.json, pins.ts) */
  // The one list of pins: Julian edits title and description, says ja or nein; pictures come from a local cache the server fills on a click.
  const PIN_LIMITS = { title: 100, description: 500, alt: 500 };
  const COMPLETE = /\b(every|all|complete)\b/i;
  const PIN_FILTERS = [['offen', 'Zu entscheiden'], ['anmerkung', 'Mit Anmerkung'], ['ja', 'Ja'], ['nein', 'Nein'], ['geplant', 'Geplant'], ['alle', 'Alle']];
  // What a pin shows (the test line of 2026-11-04): as pins.ts reads it, the file's kind or the id's prefix.
  const PIN_KINDS = [['alle', 'Alle Arten'], ['cover', 'Einzel-Cover'], ['wall', 'Wände'], ['decades', 'Jahrzehnte'], ['compare', 'Vergleich']];
  const pinKindName = { cover: 'Einzel-Cover', wall: 'Wand', decades: 'Jahrzehnte', compare: 'Vergleich' };
  // A remark Claude has not worked off yet (pins.ts openRemark; umgang §15, 2026-12-03).
  const openRemark = p => !!p.remark && !p.remarkDone && ['entwurf', 'ja', 'nein'].includes(p.status);
  const kindOf = p => p.kind || (p.id.startsWith('cover-') ? 'cover' : p.id.startsWith('compare-') ? 'compare' : p.id.startsWith('decades-') ? 'decades' : 'wall');
  let pinData = S ? null : { queue: D.pins.queue, pictures: {}, file: D.pins.file };
  let pinFilter = 'offen', pinKind = 'alle', pinLoading = false;
  const pinEdits = {}; // id -> {title, description, alt, remark}, unsaved
  const pinShow = {};  // id -> 'prod' | 'dev'
  async function loadPins() {
    if (!S || pinLoading) return;
    pinLoading = true;
    try { pinData = await api('/api/pins'); } catch (err) { pinData = { error: err.message }; }
    pinLoading = false;
    if (view === 'pins') render();
  }
  function pinValue(p, k) { return pinEdits[p.id] && pinEdits[p.id][k] !== undefined ? pinEdits[p.id][k] : (p[k] || ''); }
  function pinProblems(p) {
    const out = [];
    const t = pinValue(p, 'title').trim(), d = pinValue(p, 'description').trim();
    if (!t) out.push('Titel fehlt');
    if (t.length > PIN_LIMITS.title) out.push(`Titel ${t.length} von ${PIN_LIMITS.title}`);
    if (!d) out.push('Beschreibung fehlt');
    if (d.length > PIN_LIMITS.description) out.push(`Beschreibung ${d.length} von ${PIN_LIMITS.description}`);
    const a = pinValue(p, 'alt').trim();
    if (a.length > PIN_LIMITS.alt) out.push(`Alt-Text ${a.length} von ${PIN_LIMITS.alt}`);
    for (const x of [t, d, a]) { const m = x.match(COMPLETE); if (m) out.push(`„${m[0]}“ behauptet Vollständigkeit`); }
    return out;
  }
  function remarkState(p) {
    if (!p.remark) return '';
    if (p.remarkDone) return `<span class="pin-count small">von Claude erledigt ${esc(p.remarkDone)}</span>`;
    return '<span class="pin-count small lvl-act">wartet auf Claude</span>';
  }
  // Saves the remark (and any text) and leaves the pin open: the remark is then a request to Claude.
  /* Even brightness (Julian, 2026-12-06: „baue das als optionalen Button"): `even=1` in the picture address of a montage pin. */
  function evenBtn(p) {
    if (!/\/pin\.jpg(\?|$)/.test(p.picture)) return '';
    const on = /[?&]even=1(&|$)/.test(p.picture);
    return `<button class="btn ghost ${on ? 'on' : ''}" data-pin-act="even" data-pin="${esc(p.id)}" aria-pressed="${on}" title="zieht die Cover im Bild auf eine ähnliche Helligkeit; rechnet das Bild danach auf dem Dev-Server neu">Helligkeit angleichen${on ? ' ✓' : ''}</button>`;
  }
  function backBtn(p) { return `<button class="btn ghost" data-pin-act="back" data-pin="${esc(p.id)}" ${pinValue(p, 'remark').trim() ? '' : 'disabled'} title="speichert die Anmerkung, der Pin bleibt offen; Claude arbeitet sie vor neuen Vorschlägen ab">Zurück an Claude</button>`; }
  function pinPicSrc(id, source, pics) { return `/pin-pictures/${id}-${source}.jpg?t=${S ? S.token : ''}&v=${encodeURIComponent(pics[source])}`; }
  const pinStatusName = { entwurf: 'zu entscheiden', ja: 'ja', nein: 'nein', geplant: 'geplant', 'veröffentlicht': 'veröffentlicht' };
  function pinCard(p) {
    const editable = ['entwurf', 'ja', 'nein'].includes(p.status);
    const pics = (pinData.pictures || {})[p.id] || {};
    const shown = pinShow[p.id] || (pics.dev ? 'dev' : pics.prod ? 'prod' : null);
    const img = shown && pics[shown] ? `<button type="button" class="pin-zoom" data-pin-open="${esc(p.id)}" title="groß ansehen (Pfeiltasten blättern, J/N entscheiden)"><img src="${esc(pinPicSrc(p.id, shown, pics))}" alt="Pin-Bild ${esc(p.title)}" loading="lazy"><span class="pin-zoom-hint">⤢ groß</span></button>` : `<div class="pin-noimg">noch kein Bild geholt</div>`;
    const srcSeg = ['prod', 'dev'].map(k => pics[k] ? `<button class="${shown === k ? 'on' : ''}" data-pin-act="show-${k}" data-pin="${esc(p.id)}">${k === 'prod' ? 'Produktion' : 'Dev-Server'}</button>` : '').join('');
    const fetchBtns = S ? `<button class="btn ghost" data-pin-act="pic-prod" data-pin="${esc(p.id)}" title="einmal von buyitscovers.com, höchstens alle 5 s">Bild von Produktion</button><button class="btn ghost" data-pin-act="pic-dev" data-pin="${esc(p.id)}" title="vom laufenden npm run dev auf :3000">vom Dev-Server</button>` : '';
    const probs = editable ? pinProblems(p) : [];
    const t = pinValue(p, 'title'), d = pinValue(p, 'description');
    const counter = (n, max) => `<span class="pin-count ${n > max ? 'over' : ''}">${n}/${max}</span>`;
    const dirty = !!pinEdits[p.id];
    const fields = editable
      ? `<label class="pin-field">Titel ${counter(t.trim().length, PIN_LIMITS.title)}<input data-pin-field="title" data-pin="${esc(p.id)}" value="${esc(t)}"></label>
         <label class="pin-field">Beschreibung ${counter(d.trim().length, PIN_LIMITS.description)}<textarea rows="6" data-pin-field="description" data-pin="${esc(p.id)}">${esc(d)}</textarea></label>
         <label class="pin-field">Alt-Text (Pinterest, „More options“) ${counter(pinValue(p, 'alt').trim().length, PIN_LIMITS.alt)}<textarea rows="2" data-pin-field="alt" data-pin="${esc(p.id)}" placeholder="bei Einzel-Covern gefüllt, sonst optional">${esc(pinValue(p, 'alt'))}</textarea></label>
         <label class="pin-field">Deine Anmerkung — Änderungswunsch an Claude ${remarkState(p)}<textarea rows="2" data-pin-field="remark" data-pin="${esc(p.id)}" placeholder="optional, z. B. „anderes Cover nehmen“ oder „Titel kürzer“">${esc(pinValue(p, 'remark'))}</textarea></label>`
      : `<div class="pin-title">${esc(p.title)}</div><p class="small">${esc(p.description)}</p>${p.alt ? `<p class="small muted"><b>Alt:</b> ${esc(p.alt)}</p>` : ''}${p.remark ? `<p class="small"><b>Anmerkung:</b> ${esc(p.remark)}</p>` : ''}`;
    const acts = editable && S
      ? `<div class="pin-acts"><button class="btn yes ${p.status === 'ja' ? 'on' : ''}" data-pin-act="ja" data-pin="${esc(p.id)}" ${probs.length ? 'disabled title="erst die Hinweise oben lösen"' : ''}>Ja</button><button class="btn no ${p.status === 'nein' ? 'on' : ''}" data-pin-act="nein" data-pin="${esc(p.id)}">Nein</button><button class="btn ghost ${p.status === 'entwurf' ? 'on' : ''}" data-pin-act="entwurf" data-pin="${esc(p.id)}">Offen</button><button class="btn ghost" data-pin-act="save" data-pin="${esc(p.id)}" ${dirty ? '' : 'disabled'}>Text speichern</button>${backBtn(p)}${evenBtn(p)}</div>`
      : editable ? '<p class="small muted">Entscheiden geht nur über <code>npm run cockpit</code> (mit Server).</p>' : '';
    return `<article class="pin-card st-${esc(p.status)}" id="pin-${esc(p.id)}">
      <div class="pin-pic">${img}<div class="pin-src">${srcSeg}</div><div class="pin-fetch">${fetchBtns}</div></div>
      <div class="pin-body">
        <div class="pin-head"><span class="pill pin-st-${esc(p.status)}">${esc(pinStatusName[p.status] || p.status)}</span> <span class="pill">${esc(pinKindName[kindOf(p)] || kindOf(p))}</span> <span class="small muted">${esc(p.slot || 'ohne Termin')} · ${esc(p.board)}${p.decided ? ' · entschieden ' + esc(p.decided) : ''}</span></div>
        ${p.note ? `<div class="pin-note small"><b>Hinweis:</b> ${esc(p.note)}</div>` : ''}
        ${fields}
        ${probs.length ? `<ul class="pin-probs small">${probs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <div class="small"><a href="${esc(p.link)}" target="_blank" rel="noopener">Ziel öffnen</a> · <a href="${esc(p.picture)}" target="_blank" rel="noopener">Bild auf der Seite</a> · <code>${esc(p.id)}</code>${dirty ? ' · <span class="lvl-act">ungespeichert</span>' : ''}</div>
        ${acts}
      </div></article>`;
  }
  function vPins() {
    if (S && !pinData) { loadPins(); return topbar('Pins', 'lädt …', false); }
    if (!pinData || pinData.error || !pinData.queue) return topbar('Pins', '', false) + `<div class="box"><p>${esc((pinData && pinData.error) || D.pins.error || D.pins.file + ' fehlt')}</p></div>`;
    const all = pinData.queue.pins.slice().sort((a, b) => (a.slot || '9999').localeCompare(b.slot || '9999'));
    const inSel = (k, p) => k === 'alle' || (k === 'offen' ? p.status === 'entwurf' : k === 'anmerkung' ? openRemark(p) : k === 'geplant' ? ['geplant', 'veröffentlicht'].includes(p.status) : p.status === k);
    const inFilter = p => inSel(pinFilter, p);
    const n = k => all.filter(p => inSel(k, p)).length;
    const seg = `<div class="seg" data-pinfilter>${PIN_FILTERS.map(([k, label]) => `<button data-val="${k}" class="${pinFilter === k ? 'on' : ''}">${label} <span class="count">${n(k)}</span></button>`).join('')}</div>`;
    const inKind = p => pinKind === 'alle' || kindOf(p) === pinKind;
    const kinds = `<div class="seg" data-pinkind>${PIN_KINDS.map(([k, label]) => `<button data-val="${k}" class="${pinKind === k ? 'on' : ''}">${label} <span class="count">${all.filter(p => inFilter(p) && (k === 'alle' || kindOf(p) === k)).length}</span></button>`).join('')}</div>`;
    const shown = all.filter(p => inFilter(p) && inKind(p));
    pinShownIds = shown.map(p => p.id);
    return topbar('Pins', `${esc(pinData.file)} · zuletzt geändert ${esc(pinData.queue.updated)} · Ja heißt: Claude plant ihn in Pinterest ein`, false) +
      `<div class="pin-bar">${seg}${kinds}${S ? `<button class="btn ghost" data-pin-act="reload">neu laden</button>` : ''}</div>` +
      (shown.length ? shown.map(pinCard).join('') : '<p class="muted">Nichts in dieser Auswahl.</p>');
  }

  /* Large preview (Julian, 2026-12-03: „ich muss die erstellten bilder in großer vorschau sehen können“).
     A modal over the view: the picture as big as the window allows, a click shows it at 100 % (scrollable),
     beside it the text as Pinterest gets it, the feed width (≈ 236 px), the problems and Ja/Nein/Offen.
     Arrows page through the pins the view showed when it opened; after Ja or Nein it moves to the next one. */
  const pinBox = { ids: null, i: 0, full: false };
  let pinShownIds = [];
  function pinBoxEl() {
    let d = document.getElementById('pinbox');
    if (!d) { d = document.createElement('dialog'); d.id = 'pinbox'; d.className = 'pinbox'; d.setAttribute('aria-label', 'Pin groß'); document.body.appendChild(d); d.addEventListener('close', () => { pinBox.ids = null; d.innerHTML = ''; }); }
    return d;
  }
  function openPinBox(id) {
    const ids = pinShownIds.includes(id) ? pinShownIds.slice() : [id];
    pinBox.ids = ids; pinBox.i = ids.indexOf(id); pinBox.full = false;
    const d = pinBoxEl();
    renderPinBox();
    if (!d.open) d.showModal();
  }
  function closePinBox() { const d = document.getElementById('pinbox'); if (d && d.open) d.close(); }
  function stepPinBox(k) {
    if (!pinBox.ids) return;
    const n = pinBox.i + k;
    if (n < 0 || n >= pinBox.ids.length) return;
    pinBox.i = n; pinBox.full = false; renderPinBox();
  }
  function renderPinBox() {
    const d = document.getElementById('pinbox');
    if (!d || !pinBox.ids || !pinData || !pinData.queue) return;
    const id = pinBox.ids[pinBox.i];
    const p = pinData.queue.pins.find(x => x.id === id);
    if (!p) { closePinBox(); return; }
    const editable = ['entwurf', 'ja', 'nein'].includes(p.status);
    const pics = (pinData.pictures || {})[p.id] || {};
    const shown = pinShow[p.id] || (pics.dev ? 'dev' : pics.prod ? 'prod' : null);
    const src = shown && pics[shown] ? pinPicSrc(p.id, shown, pics) : null;
    const probs = editable ? pinProblems(p) : [];
    const srcSeg = ['prod', 'dev'].map(k => pics[k] ? `<button class="${shown === k ? 'on' : ''}" data-pin-act="show-${k}" data-pin="${esc(p.id)}">${k === 'prod' ? 'Produktion' : 'Dev-Server'}</button>` : '').join('');
    const fetchBtns = S ? `<button class="btn ghost" data-pin-act="pic-prod" data-pin="${esc(p.id)}">Bild von Produktion</button> <button class="btn ghost" data-pin-act="pic-dev" data-pin="${esc(p.id)}">vom Dev-Server</button>` : '';
    const n = pinBox.ids.length;
    const alt = pinValue(p, 'alt'), remark = pinValue(p, 'remark');
    const acts = editable && S
      ? `<div class="pin-acts"><button class="btn yes ${p.status === 'ja' ? 'on' : ''}" data-pin-act="ja" data-pin="${esc(p.id)}" ${probs.length ? 'disabled title="erst die Hinweise lösen (in der Karte)"' : ''}>Ja <kbd>J</kbd></button><button class="btn no ${p.status === 'nein' ? 'on' : ''}" data-pin-act="nein" data-pin="${esc(p.id)}">Nein <kbd>N</kbd></button><button class="btn ghost ${p.status === 'entwurf' ? 'on' : ''}" data-pin-act="entwurf" data-pin="${esc(p.id)}">Offen</button>${evenBtn(p)}</div>`
      : editable ? '<p class="small muted">Entscheiden geht nur über <code>npm run cockpit</code>.</p>' : '';
    d.innerHTML = `<div class="pinbox-stage ${pinBox.full ? 'full' : ''}">${src
        ? `<img src="${esc(src)}" alt="Pin-Bild ${esc(p.title)}" data-pinbox-zoom title="${pinBox.full ? 'ins Fenster einpassen' : 'in voller Größe (100 %)'}">`
        : `<div class="pinbox-noimg"><p>Noch kein Bild geholt.</p>${fetchBtns}</div>`}</div>
      <div class="pinbox-side">
        <div class="pinbox-top"><button class="btn ghost" data-pinbox-step="-1" ${pinBox.i === 0 ? 'disabled' : ''} aria-label="voriger Pin">←</button><span class="small muted">${pinBox.i + 1} von ${n}</span><button class="btn ghost" data-pinbox-step="1" ${pinBox.i === n - 1 ? 'disabled' : ''} aria-label="nächster Pin">→</button><button class="btn ghost" data-pinbox-close aria-label="schließen">✕</button></div>
        <div class="pin-head"><span class="pill pin-st-${esc(p.status)}">${esc(pinStatusName[p.status] || p.status)}</span> <span class="pill">${esc(pinKindName[kindOf(p)] || kindOf(p))}</span> <span class="small muted">${esc(p.slot || 'ohne Termin')} · ${esc(p.board)}</span></div>
        ${acts}
        ${probs.length ? `<ul class="pin-probs small">${probs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${src ? `<div class="small muted"><span data-pinbox-size>…</span> · ${pinBox.full ? 'Klick ins Bild: einpassen' : 'Klick ins Bild: 100 %'}</div><div class="pin-src">${srcSeg}</div>` : ''}
        ${p.note ? `<div class="pin-note small"><b>Hinweis:</b> ${esc(p.note)}</div>` : ''}
        <div class="pin-title">${esc(pinValue(p, 'title'))}</div>
        <p class="small">${esc(pinValue(p, 'description'))}</p>
        ${alt ? `<p class="small muted"><b>Alt:</b> ${esc(alt)}</p>` : ''}
        ${editable && S ? `<label class="pin-field">Änderungswunsch an Claude ${remarkState(p)}<textarea rows="3" data-pin-field="remark" data-pin="${esc(p.id)}" placeholder="z. B. „anderes Cover nehmen“ oder „Titel kürzer“">${esc(remark)}</textarea></label><div class="pin-acts">${backBtn(p)}</div>` : remark ? `<p class="small"><b>Anmerkung:</b> ${esc(remark)}</p>` : ''}
        ${pinEdits[p.id] ? '<p class="small lvl-act">Text in der Karte geändert, noch nicht gespeichert — Ja oder Nein speichert ihn mit.</p>' : ''}
        ${src ? `<figure class="pinbox-feed"><img src="${esc(src)}" alt=""><figcaption class="small muted">so breit im Pinterest-Feed (236 px)</figcaption></figure>` : ''}
        <div class="small"><a href="${esc(p.link)}" target="_blank" rel="noopener">Ziel öffnen</a> · <a href="${esc(p.picture)}" target="_blank" rel="noopener">Bild auf der Seite</a></div>
      </div>`;
    const big = d.querySelector('[data-pinbox-zoom]'), size = d.querySelector('[data-pinbox-size]');
    if (big && size) { const show = () => { if (big.naturalWidth) size.textContent = `${big.naturalWidth} × ${big.naturalHeight} px`; }; if (big.complete) show(); else big.addEventListener('load', show, { once: true }); }
  }
  document.addEventListener('click', e => {
    const note = NARROW.matches && !e.target.closest('a') && e.target.closest('.pin-note');
    if (note) { note.classList.toggle('open'); return; }
    const o = e.target.closest('[data-pin-open]');
    if (o) { e.preventDefault(); openPinBox(o.dataset.pinOpen); return; }
    const d = document.getElementById('pinbox');
    if (!d || !d.open) return;
    if (e.target === d || e.target.closest('[data-pinbox-close]')) { closePinBox(); return; }
    const st = e.target.closest('[data-pinbox-step]');
    if (st) { stepPinBox(Number(st.dataset.pinboxStep)); return; }
    if (e.target.closest('[data-pinbox-zoom]')) { pinBox.full = !pinBox.full; renderPinBox(); }
  });
  // On the phone: swipe the picture left or right for the next or previous pin (not while it is shown at 100 %).
  let swipe = null;
  document.addEventListener('touchstart', e => {
    const st = e.target.closest('#pinbox .pinbox-stage');
    swipe = st && !pinBox.full && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!swipe) return;
    const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) { e.preventDefault(); stepPinBox(dx < 0 ? 1 : -1); }
  });
  document.addEventListener('keydown', e => {
    const d = document.getElementById('pinbox');
    if (!d || !d.open || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stepPinBox(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepPinBox(-1); }
    else if (e.key === 'j' || e.key === 'J' || e.key === 'n' || e.key === 'N') {
      const b = d.querySelector(`[data-pin-act="${e.key.toLowerCase() === 'j' ? 'ja' : 'nein'}"]`);
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    }
  });

  /* ---------------------------------------------------------------- Antwortzettel (docs/antwortzettel/, zettel.ts) */
  // Julian, 2026-12-05: „Die Antwortzettel für x und bsky sollen eine eigene Rubrik im Cockpit bekommen.“
  // Read only, from the server: the folder is git-ignored (other people's handles) and never enters docs/cockpit.html.
  // On the phone the work is: open the thread, copy the caption, share the picture to the app, copy the link.
  let zData = null, zSel = null, zPlat = 'alle', zLoading = false;
  async function loadZettel() {
    if (!S || zLoading) return;
    zLoading = true;
    try { zData = await api('/api/zettel'); } catch (err) { zData = { error: err.message }; }
    zLoading = false;
    const first = zData && zData.lists && zData.lists[0];
    const open = first ? first.sections.filter(x => x.entry && !x.entry.struck && !x.entry.posted).length : 0;
    $('#c-zettel').textContent = open || '';
    if (view === 'zettel') render();
  }
  const zPic = rel => `/zettel-files/${rel.split('/').map(encodeURIComponent).join('/')}?t=${S ? S.token : ''}`;
  const canShareFiles = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] })); } catch { return false; } };
  function zEntry(sec, i) {
    const e = sec.entry;
    const x = e.platform === 'x';
    const state = e.struck ? '<span class="pill st-deferred">gestrichen</span>' : e.posted ? '<span class="pill st-done">gepostet</span>' : '<span class="pill st-julian">offen</span>';
    const link = e.second ? (/^https?:/.test(e.second) ? e.second : 'https://' + e.second) : '';
    const reply = x ? e.caption : [e.caption, link].filter(Boolean).join(' ');
    const pics = e.pictures.length ? `<div class="z-pics">${e.pictures.map(p => `<a href="${esc(zPic(p))}" target="_blank" rel="noopener" title="groß öffnen"><img src="${esc(zPic(p))}" alt="${esc(p)}" loading="lazy"></a>`).join('')}</div>` : '<p class="small muted">Kein Bild im Ordner gefunden.</p>';
    const acts = [
      e.url ? `<a class="btn primary" href="${esc(e.url)}" target="_blank" rel="noopener">Thread öffnen ↗</a>` : '',
      reply ? `<button class="btn" data-copy="${esc(reply)}">${x ? 'Unterschrift kopieren' : 'Antwort kopieren'}</button>` : '',
      e.pictures.length && canShareFiles() ? `<button class="btn" data-zshare="${i}">Bild teilen</button>` : '',
      x && link ? `<button class="btn" data-copy="${esc(link)}">Link kopieren</button>` : '',
    ].join('');
    return `<article class="z-entry${e.struck ? ' struck' : ''}" id="z-${esc(e.label)}">
      <div class="z-head"><span class="pill z-${e.platform}">${x ? 'X' : 'Bluesky'} ${esc(e.label.slice(1))}</span> ${state}</div>
      <h3 class="z-title">${sec.title.replace(/^(<del>)?\s*[XB]\d+\s*·\s*/, '$1')}</h3>
      ${pics}
      ${e.caption ? `<div class="z-cap"><div class="small muted">Unterschrift${x ? '' : ' (mit Link)'}</div><p>${esc(e.caption)}</p>${link ? `<div class="small muted">${x ? 'Zweite Antwort, allein' : 'dahinter'}: <code>${esc(e.second)}</code></div>` : ''}</div>` : '<p class="small muted">Keine Unterschrift im Zettel.</p>'}
      <div class="btnrow z-acts">${acts}</div>
      <details class="z-more"><summary>Fakten und Notizen</summary><div class="z-body">${sec.html}</div></details>
    </article>`;
  }
  function vZettel() {
    if (!S) return topbar('Antwortzettel', 'docs/antwortzettel/ · git-ignoriert', false) + '<div class="box"><p>Die Antwortzettel enthalten fremde Handles und liegen deshalb git-ignoriert im Hauptordner; die Ansicht liest sie nur über <code>npm run cockpit</code> (mit Server), nie in diese Datei.</p></div>';
    if (!zData) { loadZettel(); return topbar('Antwortzettel', 'lädt …', false); }
    if (zData.error || !zData.lists) return topbar('Antwortzettel', '', false) + `<div class="box"><p>${esc(zData.error || 'nicht lesbar')}</p></div>`;
    if (!zData.lists.length) return topbar('Antwortzettel', esc(zData.dir), false) + '<p class="muted">Noch kein Zettel.</p>';
    const z = zData.lists.find(l => l.name === zSel) || zData.lists[0];
    zSel = z.name;
    const entries = z.sections.map((sec, i) => ({ sec, i })).filter(({ sec }) => sec.entry);
    const n = k => entries.filter(({ sec }) => k === 'alle' || sec.entry.platform === k).length;
    const shown = entries.filter(({ sec }) => zPlat === 'alle' || sec.entry.platform === zPlat);
    const pick = `<select id="zsel" class="search z-pick" aria-label="Zettel wählen">${zData.lists.map(l => `<option value="${esc(l.name)}" ${l.name === z.name ? 'selected' : ''}>${esc(l.date || l.name)} · ${(k => k === 1 ? '1 Eintrag' : k + ' Einträge')(l.sections.filter(x => x.entry).length)}${l.name.replace(/\.md$/, '') !== l.date ? ' · ' + esc(l.name.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-?/, '')) : ''}</option>`).join('')}</select>`;
    const plat = `<div class="seg" data-zplat>${[['alle', 'Alle'], ['x', 'X'], ['bsky', 'Bluesky']].map(([k, l]) => `<button data-val="${k}" class="${zPlat === k ? 'on' : ''}">${l} <span class="count">${n(k)}</span></button>`).join('')}</div>`;
    const rest = z.sections.map((sec, i) => ({ sec, i })).filter(({ sec }) => !sec.entry);
    const restHtml = rest.map(({ sec }) => `<details class="box z-sec"${entries.length ? '' : ' open'}><summary>${sec.title}</summary><div class="z-body">${sec.html}</div></details>`).join('');
    return topbar('Antwortzettel', `${esc(zData.dir)}/${esc(z.name)} · geändert ${esc(when(z.modified))} · lesen, kopieren, teilen; gepostet wird von dir, nie von hier`, false) +
      `<div class="pin-bar">${pick}${plat}<button class="btn ghost" data-zreload>neu laden</button></div>` +
      `<h2 class="z-list-title">${z.title}</h2>` +
      (z.intro ? `<details class="box z-sec"${entries.length ? '' : ' open'}><summary>Kopf: wie gesucht, Befund</summary><div class="z-body">${z.intro}</div></details>` : '') +
      (shown.length ? shown.map(({ sec, i }) => zEntry(sec, i)).join('') : entries.length ? '<p class="muted">Nichts in dieser Auswahl.</p>' : '<p class="muted small">Dieser Zettel hat keine Einträge in der Form „X1 · …“; er steht unten als Text.</p>') +
      (restHtml ? `<h3>Weitere Abschnitte</h3>${restHtml}` : '');
  }
  document.addEventListener('change', e => {
    if (e.target.id === 'zsel') { zSel = e.target.value; render(); window.scrollTo(0, 0); }
  });
  document.addEventListener('click', async e => {
    const p = e.target.closest('[data-zplat] button');
    if (p) { e.preventDefault(); zPlat = p.dataset.val; render(); return; }
    if (e.target.closest('[data-zreload]')) { e.preventDefault(); zData = null; render(); return; }
    const sh = e.target.closest('[data-zshare]');
    if (!sh || !zData) return;
    e.preventDefault();
    const z = zData.lists.find(l => l.name === zSel);
    const ent = z && z.sections[Number(sh.dataset.zshare)].entry;
    if (!ent) return;
    try {
      const files = await Promise.all(ent.pictures.map(async rel => {
        const blob = await (await fetch(zPic(rel))).blob();
        return new File([blob], rel.split('/').pop(), { type: blob.type || 'image/jpeg' });
      }));
      await navigator.share({ files });
    } catch (err) { if (err && err.name !== 'AbortError') toast('Teilen ging nicht: ' + err.message); }
  });

  const VIEWS = { home: vHome, board: vBoard, sync: vSync, tools: vTools, services: vServices, features: vFeatures, site: vSite, lab: vLab, identity: vIdentity, artefacts: vArtefacts, hints: vHints, pins: vPins, zettel: vZettel };
  function render() {
    $('#main').innerHTML = VIEWS[view]();
    if (pinBox.ids) renderPinBox();
    document.querySelectorAll('nav.side button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === view));
    // On the phone the views are one scrolling row: keep the chosen one in sight.
    const on = document.querySelector('nav.side button.on');
    if (on && NARROW.matches) { const nav = on.parentElement; nav.scrollLeft = Math.max(0, on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2); }
    const qi = $('#q');
    if (qi) qi.oninput = e => { q = e.target.value.toLowerCase().trim(); const pos = e.target.selectionStart; render(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); };
  }
  function counts() {
    $('#c-board').textContent = D.items.filter(x => !x.done).length;
    const act = D.sync.rows.filter(r => r.verdicts.some(v => v.level === 'act')).length;
    $('#c-sync').textContent = act || '';
    $('#c-sync').classList.toggle('warn', act > 0);
    $('#c-tools').textContent = D.tools.filter(t => upState(t) && !t.id.endsWith('-remote')).length + ' laufen';
    $('#c-site').textContent = D.site.filter(r => r.kind === 'page').length;
    $('#c-lab').textContent = D.lab.length;
    $('#c-feat').textContent = D.features.sections.reduce((a, s) => a + s.rows.length, 0);
  }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 3200); }

  async function api(p, body) {
    const res = await fetch(p, { method: body ? 'POST' : 'GET', headers: { 'x-cockpit-token': S.token, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || String(res.status));
    return data;
  }


  document.addEventListener('input', e => {
    const r = e.target.closest('#pinbox [data-pin-field="remark"]');
    if (r) document.querySelectorAll(`#pinbox [data-pin-act="back"]`).forEach(x => { x.disabled = !r.value.trim(); });
  });
  document.addEventListener('input', e => {
    const f = e.target.closest('[data-pin-field]');
    if (!f) return;
    const id = f.dataset.pin, k = f.dataset.pinField;
    pinEdits[id] = Object.assign(pinEdits[id] || {}, { [k]: f.value });
    // Counters and hints without a re-render, so the caret stays.
    const card = document.getElementById('pin-' + id);
    const p = pinData.queue.pins.find(x => x.id === id);
    if (!card || !p) return;
    const lab = f.closest('.pin-field'), cnt = lab && lab.querySelector('.pin-count');
    if (cnt && PIN_LIMITS[k]) { const len = f.value.trim().length; cnt.textContent = `${len}/${PIN_LIMITS[k]}`; cnt.classList.toggle('over', len > PIN_LIMITS[k]); }
    const probs = pinProblems(p);
    let ul = card.querySelector('.pin-probs');
    if (probs.length) { if (!ul) { ul = document.createElement('ul'); ul.className = 'pin-probs small'; card.querySelector('.pin-body .small:not(.pin-note)').before(ul); } ul.innerHTML = probs.map(x => `<li>${esc(x)}</li>`).join(''); } else if (ul) ul.remove();
    const yes = card.querySelector('[data-pin-act="ja"]'); if (yes) yes.disabled = probs.length > 0;
    const save = card.querySelector('[data-pin-act="save"]'); if (save) save.disabled = false;
    if (k === 'remark') document.querySelectorAll(`[data-pin-act="back"][data-pin="${CSS.escape(id)}"]`).forEach(x => { x.disabled = !f.value.trim(); });
  });
  document.addEventListener('click', async e => {
    const seg = e.target.closest('[data-pinfilter] button');
    if (seg) { e.preventDefault(); pinFilter = seg.dataset.val; render(); return; }
    const kind = e.target.closest('[data-pinkind] button');
    if (kind) { e.preventDefault(); pinKind = kind.dataset.val; render(); return; }
    const b = e.target.closest('[data-pin-act]');
    if (!b) return;
    e.preventDefault();
    const act = b.dataset.pinAct, id = b.dataset.pin;
    try {
      if (act === 'reload') { pinData = null; render(); return; }
      if (act === 'show-prod' || act === 'show-dev') { pinShow[id] = act.slice(5); render(); return; }
      if (act === 'pic-prod' || act === 'pic-dev') {
        const source = act.slice(4);
        b.disabled = true; toast(source === 'prod' ? 'Hole das Bild von der Produktion …' : 'Lasse den Dev-Server das Bild rechnen …');
        const r = await api('/api/pins/picture', { id, source });
        pinData.pictures[id] = Object.assign(pinData.pictures[id] || {}, { [source]: new Date().toISOString() });
        pinShow[id] = source;
        toast(r.covers ? `Bild da, ${r.covers} Cover` : 'Bild da');
        render(); return;
      }
      if (act === 'even') {
        const cur = pinData.queue.pins.find(x => x.id === id);
        const on = /[?&]even=1(&|$)/.test(cur.picture);
        b.disabled = true;
        const r = await api('/api/pins/save', { id, even: !on });
        pinData.queue.pins[pinData.queue.pins.findIndex(x => x.id === id)] = r.pin;
        toast((on ? 'Helligkeit wieder wie im Original' : 'Helligkeit angeglichen') + ' — der Dev-Server rechnet das Bild …');
        try {
          await api('/api/pins/picture', { id, source: 'dev' });
          pinData.pictures[id] = Object.assign(pinData.pictures[id] || {}, { dev: new Date().toISOString() });
          pinShow[id] = 'dev';
          toast('Neues Bild da');
        } catch (err) { toast('Gespeichert, aber das Bild kam nicht: ' + err.message + ' (läuft npm run dev?)'); }
        const keep = window.scrollY;
        render(); window.scrollTo(0, keep); return;
      }
      const body = { id };
      if (pinEdits[id]) Object.assign(body, pinEdits[id]);
      if (act === 'back') body.status = 'entwurf';
      else if (act !== 'save') body.status = act;
      const r = await api('/api/pins/save', body);
      const i = pinData.queue.pins.findIndex(x => x.id === id);
      pinData.queue.pins[i] = r.pin;
      delete pinEdits[id];
      if ((act === 'ja' || act === 'nein' || act === 'back') && b.closest('#pinbox') && pinBox.ids && pinBox.i < pinBox.ids.length - 1) { pinBox.i++; pinBox.full = false; }
      toast(act === 'ja' ? 'Ja — gespeichert' : act === 'nein' ? 'Nein — gespeichert' : act === 'entwurf' ? 'Wieder offen' : act === 'back' ? 'Anmerkung gespeichert — Claude arbeitet sie ab' : 'Text gespeichert');
      const keep = window.scrollY;
      render(); window.scrollTo(0, keep);
    } catch (err) { b.disabled = false; toast('Nicht gegangen: ' + err.message); }
  });

  document.addEventListener('click', async e => {
    const c = e.target.closest('[data-copy],[data-start],[data-stop],[data-reveal],[data-refresh-remote],[data-shot]');
    if (c) {
      e.preventDefault();
      try {
        if (c.dataset.copy) { await navigator.clipboard.writeText(c.dataset.copy).catch(() => {}); toast('Kopiert: ' + c.dataset.copy); }
        else if (c.dataset.start) { await api('/api/run', { id: c.dataset.start }); toolState[c.dataset.start] = { running: true, output: '' }; render(); }
        else if (c.dataset.stop) { await api('/api/stop', { id: c.dataset.stop }); }
        else if (c.dataset.reveal) {
          const out = document.querySelector(`[data-secret-out="${CSS.escape(c.dataset.reveal)}"]`);
          if (c.dataset.shown) { out.textContent = '•••••••'; delete c.dataset.shown; c.textContent = 'zeigen'; return; }
          const r = await api('/api/secret?name=' + encodeURIComponent(c.dataset.reveal));
          out.textContent = r.value; c.dataset.shown = '1'; c.textContent = 'verbergen';
        } else if (c.hasAttribute('data-refresh-remote')) { c.disabled = true; toast('Frage Produktion …'); await api('/api/refresh-remote', {}); }
        else if (c.dataset.shot) {
          const box = document.querySelector('[data-shot-out]');
          box.innerHTML = '<p class="small muted">Bild wird gemacht …</p>';
          const r = await api('/api/shot', { path: c.dataset.shot, width: Number(c.dataset.width) });
          box.innerHTML = `<img class="shot" src="${esc(r.url)}?t=${S.token}" alt="Bildschirmfoto ${esc(c.dataset.shot)}"><div class="small muted">${esc(r.file)}</div>`;
        }
      } catch (err) { toast('Nicht gegangen: ' + err.message); }
      return;
    }
    const t = e.target.closest('[data-item],[data-route],[data-lab],[data-v],[data-seg] button,[data-showdone],#close,#scrim,#theme');
    if (!t) return;
    if (t.id === 'close' || t.id === 'scrim') { closeDrawer(); if (/^#(item|route|lab)\//.test(location.hash)) history.replaceState(null, '', '#' + view); return; }
    if (t.id === 'theme') { const r = document.documentElement; const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('cockpit-theme', r.dataset.theme); } catch { /* private mode */ } return; }
    e.preventDefault();
    if (t.dataset.item) { location.hash = 'item/' + t.dataset.item; return; }
    if (t.dataset.route) { location.hash = 'route/' + t.dataset.route; return; }
    if (t.dataset.lab) { location.hash = 'lab/' + t.dataset.lab; return; }
    if (t.hasAttribute('data-showdone')) { showDone = true; render(); return; }
    if (t.dataset.v) { location.hash = t.dataset.v; return; }
    if (t.parentElement && t.parentElement.dataset.seg) {
      const k = t.parentElement.dataset.seg, v = t.dataset.val;
      if (k === 'mode') boardMode = v; if (k === 'owner') boardOwner = v; if (k === 'done') showDone = !showDone;
      render();
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  /* Deep links: #board, #board/julian, #theme/samml, #item/6.23, #route//collections, #lab/isfdb, #sync … */
  function fromHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    const [k, ...rest] = h.split('/');
    const arg = rest.join('/');
    if (VIEWS[k]) {
      view = k; q = ''; closeDrawer();
      if (k === 'board' && arg) { boardMode = 'flat'; showDone = arg === 'done'; }
      render();
      if (k === 'board' && arg) window.scrollTo(0, 0);
      return;
    }
    if (k === 'theme') { view = 'board'; boardMode = 'theme'; render(); const el = document.getElementById('th-' + arg); if (el) el.scrollIntoView({ block: 'start' }); return; }
    if (!$('#main').innerHTML) render();
    if (k === 'item') itemDrawer(arg);
    else if (k === 'route') { if (view !== 'site') { view = 'site'; render(); } routeDrawer(arg); }
    else if (k === 'lab') { if (view !== 'lab') { view = 'lab'; render(); } labDrawer(arg); }
    else render();
  }
  window.addEventListener('hashchange', fromHash);
  // Turning the phone or resizing the window across 700 px: re-render the board, never while someone types.
  NARROW.addEventListener('change', () => { if (view === 'board' && !document.activeElement.matches('input, textarea')) render(); });
  try { const th = localStorage.getItem('cockpit-theme'); if (th) document.documentElement.dataset.theme = th; } catch { /* private mode */ }
  counts();
  fromHash();
  if (S && view !== 'zettel') loadZettel(); // only for the count beside the view's name

  /* With the server: ports, tool output, and a reload when the files changed. */
  if (S) {
    const tick = async () => {
      try {
        const st = await api('/api/status');
        if (generation !== null && st.generation !== generation) { location.reload(); return; }
        generation = st.generation;
        const before = JSON.stringify([ports, toolState]);
        ports = st.ports;
        for (const [id, p] of Object.entries(st.processes)) toolState[id] = p;
        for (const id of Object.keys(toolState)) if (!st.processes[id]) delete toolState[id].running;
        if (JSON.stringify([ports, toolState]) !== before) {
          counts();
          if (view === 'tools' && !$('#drawer').classList.contains('on') && !document.activeElement.matches('#q')) render();
        }
      } catch (err) {
        // 403: the server was restarted with a new token. Stop asking; the page stays as generated.
        if (/Token|403/.test(err.message)) { clearInterval(timer); toast('Das Cockpit wurde neu gestartet — den neuen Link aus dem Terminal öffnen.'); }
      }
    };
    const timer = setInterval(tick, 3000);
    tick();
  }
})();
