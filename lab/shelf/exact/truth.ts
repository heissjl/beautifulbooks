/**
 * The four-star collage of 2026-11-18, judged by eye (docs/antwortzettel/2026-11-18.md):
 * the eleven books whose exact cover the site has. Every other book with
 * candidates exists there only in other editions.
 */
export const TRUTH: Record<string, string> = {
  castle: '111563', hillhouse: '8779587', crocodile: '14389001', giovanni: '15245127',
  chatterley: '109106', homegoing: '14333333', gladmom: '14562205', androids: '9249555',
  eastofeden: '15245131', almond: '10516687', annihilation: '10520611',
};

/**
 * Scans of the very same design under another cover id, judged by eye from a
 * contact sheet on 2026-11-22: picking one of these is picking the right cover.
 * (*Annihilation* `12919132` is the Portuguese edition with the same art and
 * is not a twin, nor are the Danish *Homegoing* `8079228` and the
 * non-English *Glad My Mom Died* `15166165`. Added after the point search,
 * same day: *Castle* `8404337`, *Glad My Mom Died* `14562204`, *Annihilation*
 * `12900600`, *Homegoing* `12498274`.)
 */
export const TWINS: Record<string, string[]> = {
  annihilation: ['8408974', '12900600'], almond: ['15224935'], homegoing: ['8079713', '12498274'], gladmom: ['15152417', '14562204'], castle: ['8404337'],
};
