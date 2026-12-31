// Shared by the website and the generated member handbook, so the two
// cannot drift apart. Edit here, not in the pages.

// `item` is the PayPal item_name and must not change — the treasurer's records
// key on it. `heading` is what the member reads, and names every class of
// member entitled to the rate, since retired and veteran members pay the same
// $30 as the over-65 rate but had no button that mentioned them.
export const tiers = [
  {
    item: 'General Membership',
    heading: 'General Membership',
    amount: '42.00',
    dues: '$40.00 annual dues',
    fee: '$2.00 PayPal processing fee',
    note: null,
  },
  {
    item: 'Student or Over 65 Membership',
    heading: 'Student, Retired, Over 65 or Veteran',
    amount: '32.00',
    dues: '$30.00 annual dues',
    fee: '$2.00 PayPal processing fee',
    note: 'Retired, over-65, student and U.S. military veteran members all pay this rate. Veterans also receive the AOH veteran pin.',
  },
];

// Rates as published in the division's New Member Book. The PayPal buttons above
// add a $2.00 processing fee on top of these.
export const duesSchedule = [
  { member: 'Regular Member', rate: '$40.00' },
  { member: 'Retired Member', rate: '$30.00' },
  { member: 'Student Member', rate: '$30.00' },
  { member: 'U.S. Military Veteran Member', rate: '$30.00, and receive a Veteran Pin' },
  { member: 'Catholic Clergy', rate: 'Free' },
];
