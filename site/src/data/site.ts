export const site = {
  name: 'Ancient Order of Hibernians',
  division: 'Patrick H. Pearse Division',
  region: 'Central Ohio',
  motto: 'Friendship, Unity, and Christian Charity',
  hall: 'Tara Hall',
  address: '274 E. Innis Ave., Columbus, Ohio 43207',
  phone: '(614) 444-5949',
  mapUrl: 'https://www.google.com/maps/place/274+E+Innis+Ave,+Columbus,+OH+43207',
  email: 'tarahallcolumbus@gmail.com',
  facebook: 'https://www.facebook.com/AOHColumbus/',
  joinUrl: '/join',
  applyUrl: 'https://join.aoh.com/',
  handbookUrl: '/member-handbook.pdf',
} as const;

/**
 * Shown on the right of the standing head. Set `text` to announce something —
 * a cancellation, dues season, a one-off closure — and it takes precedence
 * over the automatic next-event line. Set to null to fall back to that.
 */
export const announcement: { text: string; href?: string } | null = null;

export type NavLink = { label: string; href: string; children?: NavLink[]; external?: boolean };

export const nav: NavLink[] = [
  {
    label: 'About',
    href: '/officers',
    children: [
      { label: 'What We Stand For', href: '/what-we-stand-for' },
      { label: 'Officers', href: '/officers' },
      { label: 'Tara Hall', href: '/tara-hall' },
      { label: 'Division History', href: '/division-history' },
      { label: 'National History', href: '/national-history' },
      { label: 'Patrick Pearse', href: '/patrick-pearse' },
      { label: 'Commodore Barry', href: '/commodore-barry' },
      { label: 'The Great Irish Hunger', href: '/great-irish-hunger' },
      { label: 'Songs of the Order', href: '/songs' },
    ],
  },
  {
    label: 'Awards & Recognition',
    href: '/past-presidents',
    children: [
      { label: 'Past Presidents', href: '/past-presidents' },
      { label: 'Commodore Barry Award', href: '/commodore-barry-award' },
      { label: 'Hibernian of the Year', href: '/hibernian-of-the-year' },
    ],
  },
  {
    label: 'Events',
    href: '/events',
    children: [
      { label: 'Calendar', href: '/events' },
      { label: 'The Division Year', href: '/traditions' },
    ],
  },
  {
    label: 'Get Involved',
    href: '/join',
    children: [
      { label: 'Join the AOH', href: '/join' },
      { label: 'Committees & Charities', href: '/committees' },
      { label: 'Scholarships', href: '/scholarships' },
      { label: 'Pay Dues', href: '/pay-dues' },
    ],
  },
  { label: 'Irish Links', href: '/irish-links' },
];
