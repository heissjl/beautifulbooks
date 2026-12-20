import ISBN from 'isbn3';
import { describe, expect, it } from 'vitest';
import { registrationArea, registrationGroupKeys } from '../normalize';

/**
 * The hand-written table in `registrationArea` against the ISBN agency's
 * range table, as `isbn3` ships it (refreshed monthly from the agency's
 * RangeMessage; ROADMAP 6.119). The table keeps its own wording, because the
 * link note quotes the place and German needs a sentence for each; what it
 * must not do is name a group the agency does not have.
 */
const agencyGroups = new Set(Object.keys(ISBN.groups).map(k => k.replace('-', '')));

describe('registration groups against the agency range table (6.119)', () => {
  it('names only groups the agency has', () => {
    expect(registrationGroupKeys().filter(k => !agencyGroups.has(k))).toEqual([]);
  });

  it('knows the two groups the fixtures turned up without a place', () => {
    // 978-65 is Brazil's second group (978-85 the first); 978-9962 Panama.
    expect(registrationArea('9786500000000')?.place).toBe('Brazil');
    expect(registrationArea('9789962000000')?.place).toBe('Panama');
  });
});
