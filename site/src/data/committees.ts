// Shared by the website and the generated member handbook, so the two
// cannot drift apart. Edit here, not in the pages.

// Committee remits follow the division's New Member Book. The "here" notes describe
// what each one actually does at Tara Hall; national pages are linked, not copied,
// because much of that material is campaign news that dates quickly.
export const committees = [
  {
    name: 'Catholic Action',
    remit: 'Coordinates all relations between Church activities and the Division.',
    here: 'Holy Rosary is offered in the library before every general meeting, and the division turns out for First Saturday Mass at a rotating parish each month.',
    partners: null,
    local: { label: 'First Saturday Mass', href: '/traditions' },
    national: { label: 'Catholic Action nationally', href: 'https://aoh.com/catholic-action/' },
  },
  {
    name: 'Missions & Charities',
    remit: 'Coordinates and handles all charitable causes and donations.',
    here: 'Our giving runs to Project St. Patrick, the Dead Theologian’s Society and Freedom for All Ireland, alongside local, state and national appeals as they arise. Everything the division supports is listed below.',
    partners: null,
    local: null,
    national: {
      label: 'The national Hibernian Charity Appeal',
      href: 'https://aoh.com/charities-and-missions/',
    },
  },
  {
    name: 'Patrick Pearse Hunger Project',
    remit: 'Keeps the memory of the Great Hunger by working against hunger now.',
    here: 'The division supports Mary’s Meals, which feeds children at school in sixteen countries; the SSCM Food Pantry, serving six Columbus zip codes including our own; and Feed The Kids Columbus, which feeds students across some thirty city schools.',
    partners: [
      {
        label: "Mary's Meals",
        href: 'https://www.marysmealsusa.org/get-involved/marys-meals-ohio',
      },
      { label: 'SSCM Food Pantry', href: 'https://sscmfoodpantry.org/index.html' },
      { label: 'Feed The Kids Columbus', href: 'https://feedthekidscolumbus.com' },
    ],
    local: { label: 'The Great Irish Hunger', href: '/great-irish-hunger' },
    national: {
      label: 'The Hibernian Hunger Project nationally',
      href: 'https://aoh.com/hibernian-hunger-project/',
    },
  },
  {
    name: 'Veterans Affairs',
    remit: 'Serves as a resource to promote Veteran causes both internal and external to the Division.',
    here: 'Members who have served are recognized with the AOH veteran pin, and veterans pay a reduced annual due.',
    partners: null,
    local: { label: 'Veteran dues rate', href: '/pay-dues' },
    national: {
      label: 'The national veterans benefits directory',
      href: 'https://aoh.com/veterans-affairs/',
    },
  },
  {
    name: 'Freedom for All Ireland',
    remit: 'Serves as a resource to promote Irish Unity and to update the Division on all developments in that regard.',
    here: 'Every April the division plays road bowling — the old Irish road game — to raise funds for the cause, and the committee keeps members current on the North.',
    partners: null,
    local: { label: 'Road bowling, each April', href: '/traditions' },
    national: {
      label: 'Freedom For All Ireland nationally',
      href: 'https://aoh.com/freedom-for-all-ireland/',
    },
  },
  {
    name: 'Project St. Patrick',
    remit: 'Supports men and women in formation for the priesthood and religious life.',
    here: 'The division contributes to the national vocations fund, which pays toward seminarian and novice education and can carry a grant in the name of a chaplain or a brother who has died.',
    partners: null,
    local: null,
    national: {
      label: 'Project St. Patrick, with the current forms',
      href: 'https://aoh.com/project-st-patrick/',
    },
  },
  {
    name: 'Committee on the Sick',
    remit: 'Manages and coordinates the Hibernian Prayer List for the Division.',
    here: 'If a member or a member’s family is ill, the committee sees that the division knows and that they are prayed for.',
    partners: null,
    local: null,
    national: null,
  },
  {
    name: 'Home Committee',
    remit: 'Serves as a communication mechanism between Tara Hall and the Division.',
    here: 'Tara Hall is the division’s own building. This committee keeps the hall and the membership talking to one another.',
    partners: null,
    local: { label: 'Tara Hall', href: '/' },
    national: null,
  },
  {
    name: 'Standing Committee',
    remit: 'Handles all filed grievances between members and serves as the arbiter in such cases.',
    here: 'The chair of the Standing Committee is an elected officer of the division.',
    partners: null,
    local: { label: 'Division officers', href: '/officers' },
    national: null,
  },
];

// The Patrick Pearse Hunger Project's partners. St. Ladislas Food Pantry, which the
// division supported for years, has since closed.
export const charities = [
  {
    name: "Mary's Meals",
    note: 'School meals for children in sixteen countries — $25.20 feeds one child for a school year.',
    href: 'https://www.marysmealsusa.org/get-involved/marys-meals-ohio',
  },
  {
    name: 'SSCM Food Pantry',
    note: 'Groceries for households across six Columbus zip codes, our own 43207 among them.',
    href: 'https://sscmfoodpantry.org/index.html',
  },
  {
    name: 'Feed The Kids Columbus',
    note: 'Meals and snacks for food-insecure students in some thirty Columbus schools.',
    href: 'https://feedthekidscolumbus.com',
  },
  {
    name: 'Freedom for All Ireland',
    note: 'The national appeal for peace and unity in Ireland.',
    href: null,
  },
  {
    name: 'Project St. Patrick',
    note: 'Education for seminarians and those in religious life.',
    href: null,
  },
  { name: "Dead Theologian's Society", note: 'Catholic youth formation.', href: null },
  {
    name: 'Local, state and national charities',
    note: 'As causes arise through the year.',
    href: null,
  },
];
