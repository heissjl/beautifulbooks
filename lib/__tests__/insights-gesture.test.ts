/** The first sign of a hand on the page (ROADMAP 2.18t): what both counters wait for. */
import { describe, expect, it, vi } from 'vitest';
import { GESTURES, gestureSeen, watchGestures } from '../insights/gesture';

function page() {
  const listeners = new Map<string, Set<(e: Event) => void>>();
  return {
    addEventListener: (name: string, fn: unknown) => void (listeners.get(name) ?? listeners.set(name, new Set()).get(name)!).add(fn as (e: Event) => void),
    removeEventListener: (name: string, fn: unknown) => void listeners.get(name)?.delete(fn as (e: Event) => void),
    fire: (name: string, isTrusted = true) => [...(listeners.get(name) ?? [])].forEach(fn => fn({ isTrusted } as Event)),
    count: () => [...listeners.values()].reduce((n, s) => n + s.size, 0),
  };
}

describe('watchGestures', () => {
  it.each(GESTURES)('takes a trusted %s for a hand', name => {
    const p = page();
    const watch = watchGestures(p);
    expect(watch.seen()).toBe(false);
    p.fire(name);
    expect(watch.seen()).toBe(true);
  });

  it('does not take a scroll, which a script can cause, nor an event a script made up', () => {
    const p = page();
    const watch = watchGestures(p);
    p.fire('scroll');
    p.fire('click', false);
    expect(watch.seen()).toBe(false);
  });

  it('calls back once, then stops listening; a late caller is called at once', () => {
    const p = page();
    const watch = watchGestures(p);
    const early = vi.fn();
    const gone = vi.fn();
    watch.onFirst(early);
    watch.onFirst(gone)();
    p.fire('wheel');
    p.fire('keydown');
    expect(early).toHaveBeenCalledTimes(1);
    expect(gone).not.toHaveBeenCalled();
    expect(p.count()).toBe(0);
    const late = vi.fn();
    watch.onFirst(late);
    expect(late).toHaveBeenCalledTimes(1);
  });

  it('sees no hand on the server', () => {
    expect(gestureSeen()).toBe(false);
  });
});
