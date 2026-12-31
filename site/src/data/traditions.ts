// Shared by the website and the generated member handbook, so the two
// cannot drift apart. Edit here, not in the pages.

const regular = [
  {
    name: 'First Saturday Mass',
    when: 'Monthly',
    detail: 'Rotating parishes, with breakfast and fellowship to follow.',
  },
  {
    name: 'Traditional Music Nights',
    when: 'Every Friday',
    detail: 'Trad sessions at Tara Hall.',
  },
  {
    name: 'Birthday Night Celebration',
    when: 'Monthly',
    detail: 'At Tara Hall.',
  },
];

const year = [
  {
    name: 'Tara Hall Cleanup',
    when: 'Early March',
    detail: 'The Saturday before green season — all hands on the hall.',
  },
  {
    name: 'Proclamation Day Celebration',
    when: 'Early March',
    detail: 'Marking the reading of the Proclamation of the Irish Republic.',
  },
  {
    name: "St. Patrick's Day Celebration",
    when: 'March 17th',
    detail: 'The year’s high day at Tara Hall.',
  },
  {
    name: 'Freedom for All Ireland Road Bowling',
    when: 'Late April',
    detail: 'The old Irish road game, played for the Freedom for All Ireland fund.',
  },
  {
    name: 'Division Golf Outing',
    when: 'Early June',
    detail: 'An annual outing in aid of the division’s charitable work.',
  },
  {
    name: 'Dublin Irish Festival Parade & Beer Truck',
    when: 'Early August',
    detail: 'The division marches, and works the beer truck.',
  },
  {
    name: 'Commodore Barry Day',
    when: 'Early September',
    detail: 'A national holiday of the Order, honoring the father of the U.S. Navy.',
  },
  {
    name: 'Celtic New Year',
    when: 'November',
    detail: 'Samhain — the turn of the Celtic year.',
  },
];

const conventions = [
  { name: 'National Convention', when: 'Biannually', detail: 'In a rotating location.' },
  { name: 'State Convention', when: 'Biannually', detail: 'In a rotating location.' },
];

export const traditionGroups = [
  { title: 'Through the month', items: regular },
  { title: 'Through the year', items: year },
];

// National and state business rather than the division's own calendar. The
// handbook files these under Division Information; the website keeps them at
// the foot of the division year.
export { conventions };
