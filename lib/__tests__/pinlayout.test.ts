import { describe, expect, it } from 'vitest';
import { PIN_CREDIT_CHARS, PIN_CREDIT_LINES_MAX, PIN_MARGIN, PIN_SIZE, pinCount, pinCredits, pinLayout, pinTitleLines, pinTitleSize, type Rect } from '../pinlayout';

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

describe.each([9, 6] as const)('a pin with %i covers (ROADMAP 5.5a)', count => {
  const L = pinLayout(count);

  it('is 2:3 and holds 2:3 tiles inside the canvas, none overlapping', () => {
    expect(L.width).toBe(PIN_SIZE.width);
    expect(L.height).toBe(PIN_SIZE.height);
    expect(L.width * 3).toBe(L.height * 2);
    expect(L.tiles).toHaveLength(count);
    for (const t of L.tiles) {
      expect(t.width * 3).toBe(t.height * 2);
      expect(t.x).toBeGreaterThanOrEqual(0);
      expect(t.x + t.width).toBeLessThanOrEqual(L.width);
      expect(t.y).toBeGreaterThanOrEqual(L.head.y + L.head.height);
      expect(t.y + t.height).toBeLessThanOrEqual(L.foot.y);
    }
    for (let i = 0; i < count; i++) for (let j = i + 1; j < count; j++) expect(overlaps(L.tiles[i], L.tiles[j])).toBe(false);
  });

  it('runs row by row, three across, centred', () => {
    expect(L.tiles[1].x).toBeGreaterThan(L.tiles[0].x);
    expect(L.tiles[2].y).toBe(L.tiles[0].y);
    expect(L.tiles[3].y).toBeGreaterThan(L.tiles[0].y);
    const left = L.tiles[0].x;
    const right = L.width - (L.tiles[2].x + L.tiles[2].width);
    expect(Math.abs(left - right)).toBeLessThanOrEqual(1);
  });

  it('leaves the head two lines of the title and a line under it, and the foot the site line', () => {
    expect(L.head.y).toBeGreaterThan(0);
    expect(L.titleLines).toBe(2);
    expect(L.head.height).toBeGreaterThanOrEqual(2 * L.type.title * 1.1 + L.type.line * 1.3);
    expect(L.foot.y + L.foot.height).toBe(L.height - L.head.y);
    expect(L.foot.height).toBeGreaterThanOrEqual(L.type.site * 1.4);
    expect(L.head.x).toBe(PIN_MARGIN);
    expect(L.head.width).toBe(L.width - 2 * PIN_MARGIN);
  });
});

it('a one-line title hands its second line to the covers', () => {
  const two = pinLayout(9);
  const one = pinLayout(9, { titleLines: 1 });
  expect(one.head.height).toBeLessThan(two.head.height);
  expect(one.head.height).toBeGreaterThanOrEqual(one.type.title * 1.1 + one.type.line * 1.3);
  expect(one.tiles[0].height).toBeGreaterThan(two.tiles[0].height);
  expect(one.foot.y + one.foot.height).toBe(two.foot.y + two.foot.height);
});

describe('pinTitleLines', () => {
  it('reserves one line for a short title and two for a long one, erring towards two', () => {
    expect(pinTitleLines('Dune')).toBe(1);
    expect(pinTitleLines('Nineteen Eighty-Four')).toBe(1);
    expect(pinTitleLines('The Fellowship of the Ring')).toBe(1);
    expect(pinTitleLines("Harry Potter and the Philosopher's Stone")).toBe(2);
    expect(pinTitleLines('SF Masterworks')).toBe(1);
    // 29 letters at 60 px: about 780 px in Xanh, but the estimate keeps two lines.
    expect(pinTitleLines('The Left Hand of Darkness and')).toBe(2);
  });
});

it('six covers come out larger than nine', () => {
  expect(pinLayout(6).tiles[0].width).toBeGreaterThan(pinLayout(9).tiles[0].width);
});

it('a credits line takes its room from the covers, not from the title', () => {
  const plain = pinLayout(9);
  const credited = pinLayout(9, { credits: true });
  expect(credited.foot.height).toBeGreaterThan(plain.foot.height);
  expect(credited.head.y).toBe(plain.head.y);
  expect(credited.tiles[0].height).toBeLessThan(plain.tiles[0].height);
});

describe('pinTitleSize', () => {
  it('sets a short title larger and a long one smaller, never larger than its ceiling allows', () => {
    expect(pinTitleSize('Dune')).toBe(72);
    expect(pinTitleSize('Nineteen Eighty-Four')).toBe(72);
    expect(pinTitleSize('Dune')).toBeGreaterThan(pinTitleSize("Harry Potter and the Philosopher's Stone"));
    expect(pinTitleSize("Harry Potter and the Philosopher's Stone")).toBe(60);
    expect(pinTitleSize('The Hitchhiker’s Guide to the Galaxy and Other Stories')).toBeLessThan(60);
    expect(pinTitleSize('A very long title that no cover would carry on one line, let alone two of them')).toBeLessThan(pinTitleSize('The Hitchhiker’s Guide to the Galaxy and Other Stories'));
  });
});

describe('pinCount', () => {
  it('draws nine, six, or nothing — never a half row', () => {
    expect(pinCount(14)).toBe(9);
    expect(pinCount(9)).toBe(9);
    expect(pinCount(8)).toBe(6);
    expect(pinCount(6)).toBe(6);
    expect(pinCount(5)).toBe(0);
    expect(pinCount(0)).toBe(0);
  });
});

describe('the credits on a pin picture name every artist of the covers shown (Julian, 2026-12-04)', () => {
  const nine = ['Ron Walotsky', 'Robert Pepper', 'Gervasio Gallardo', 'Gervasio Gallardo', 'Sheryl Slavitt', undefined, 'Ray Cruz', 'Donna Violetti', 'Bob Pepper'];
  it('lists each name once, all of them, with the source, and wraps instead of cutting', () => {
    const c = pinCredits(nine, 'ISFDB');
    expect(c.text).toBe('Cover art: Ron Walotsky, Robert Pepper, Gervasio Gallardo, Sheryl Slavitt, Ray Cruz, Donna Violetti and Bob Pepper (ISFDB)');
    expect(c.text).not.toContain('and others');
    expect(c.lines).toBe(2);
  });
  it('says nothing when no cover has a credit, one line for one name', () => {
    expect(pinCredits([undefined, undefined])).toEqual({ text: '', lines: 0 });
    expect(pinCredits(['Chris Moore'], 'ISFDB')).toEqual({ text: 'Cover art: Chris Moore (ISFDB)', lines: 1 });
  });
  it('gives the covers less room for every further line of credits', () => {
    const one = pinLayout(9, { credits: true, creditLines: 1, titleLines: 1 });
    const two = pinLayout(9, { credits: true, creditLines: 2, titleLines: 1 });
    expect(two.tiles[0].height).toBeLessThan(one.tiles[0].height);
    expect(two.foot.height).toBeGreaterThan(one.foot.height);
  });
  it('ends in "and others" only past three lines', () => {
    const many = Array.from({ length: 20 }, (_, i) => `Artist Number ${i + 1}`);
    const c = pinCredits(many, 'ISFDB');
    expect(c.lines).toBe(PIN_CREDIT_LINES_MAX);
    expect(c.text).toMatch(/and others \(ISFDB\)$/);
    expect(c.text.length).toBeLessThanOrEqual(PIN_CREDIT_CHARS * PIN_CREDIT_LINES_MAX);
  });
});

describe('the large wall, five by four (2026-12-06)', () => {
  it('lays twenty tiles in five columns and four rows inside the canvas, smaller than the nine', () => {
    const big = pinLayout(20, { credits: true, creditLines: 2, titleLines: 1 });
    const nine = pinLayout(9, { credits: true, creditLines: 2, titleLines: 1 });
    expect(big.tiles).toHaveLength(20);
    expect(new Set(big.tiles.map(t => t.x)).size).toBe(5);
    expect(new Set(big.tiles.map(t => t.y)).size).toBe(4);
    expect(big.tiles[0].width).toBeLessThan(nine.tiles[0].width);
    for (const t of big.tiles) {
      expect(t.x).toBeGreaterThanOrEqual(0);
      expect(t.x + t.width).toBeLessThanOrEqual(PIN_SIZE.width);
      expect(t.y + t.height).toBeLessThanOrEqual(big.foot.y + 1);
      expect(t.width * 3).toBe(t.height * 2);
    }
    for (let i = 0; i < big.tiles.length; i++) for (let j = i + 1; j < big.tiles.length; j++) expect(overlaps(big.tiles[i], big.tiles[j])).toBe(false);
  });
  it('counts twenty only when asked for and when twenty came', () => {
    expect(pinCount(20, true)).toBe(20);
    expect(pinCount(20)).toBe(9);
    expect(pinCount(19, true)).toBe(9);
  });
});
