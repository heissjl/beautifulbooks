import { describe, expect, it } from 'vitest';
import { translator } from '../i18n/server';
import { reportMail } from '../walls/reportmail';

describe('reportMail (ROADMAP 4.14, Art. 16 DSA)', () => {
  it('goes to the given address and names the exact collection', () => {
    const url = new URL(reportMail('a@example.org', 'abc123', translator('en')));
    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('a@example.org');
    expect(url.searchParams.get('subject')).toContain('abc123');
    const body = url.searchParams.get('body')!;
    expect(body).toMatch(/https?:\/\/\S+\/c\/abc123/);
    expect(body).toContain('What is illegal about it, and why:');
    expect(body).toContain('My name:');
    expect(body).toContain('I leave nothing out');
  });

  it('is written in the reader’s language', () => {
    const url = new URL(reportMail('a@example.org', 'abc123', translator('de')));
    expect(url.searchParams.get('body')).toContain('Mein Name:');
  });
});
