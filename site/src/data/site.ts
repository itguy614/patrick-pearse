export const site = {
  name: 'Ancient Order of Hibernians',
  division: 'Patrick H. Pearse Division',
  region: 'Central Ohio',
  motto: 'Friendship, Unity, and Christian Charity',
  hall: 'Tara Hall',
  address: '274 E. Innis Ave., Columbus, Ohio 43207',
  mapUrl: 'https://www.google.com/maps/place/274+E+Innis+Ave,+Columbus,+OH+43207',
  email: 'tarahallcolumbus@gmail.com',
  facebook: 'https://www.facebook.com/AOHColumbus/',
  joinUrl: 'https://join.aoh.com/',
  handbookUrl: '/member-handbook.pdf',
} as const;

export type NavLink = { label: string; href: string; children?: NavLink[]; external?: boolean };

export const nav: NavLink[] = [
  {
    label: 'About',
    href: '/about',
    children: [
      { label: 'Officers', href: '/officers' },
      { label: 'Past Presidents', href: '/past-presidents' },
      { label: 'Division History', href: '/division-history' },
      { label: 'National History', href: '/national-history' },
      { label: 'Patrick Pearse', href: '/patrick-pearse' },
      { label: 'Commodore Barry', href: '/commodore-barry' },
      { label: 'Commodore Barry Award', href: '/commodore-barry-award' },
      { label: 'Hibernian of the Year', href: '/hibernian-of-the-year' },
      { label: 'The Great Irish Hunger', href: '/great-irish-hunger' },
    ],
  },
  { label: 'Events', href: '/events' },
  { label: 'Irish Links', href: '/irish-links' },
  { label: 'Pay Dues', href: '/pay-dues' },
];
