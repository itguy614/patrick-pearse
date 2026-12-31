// Shared by the website and the generated member handbook, so the two
// cannot drift apart. Edit here, not in the pages.

export type Song = {
  title: string;
  attribution: string;
  note: string;
  verses: { lines: string[]; chorus?: boolean; label?: string }[];
};

export const songs: Song[] = [
  {
    title: 'The Parting Glass',
    attribution: 'Traditional',
    note: 'Sung at the end of the night, when the company breaks up.',
    verses: [
      {
        lines: [
          "Of all the money that e'er I had",
          'I spent it in good company',
          "And all the harm I've ever done",
          'Alas, it was to none but me',
        ],
      },
      {
        lines: [
          "And all I've done for want of wit",
          "To memory now I can't recall",
          'So fill to me the parting glass',
          'Good night and joy be with you all',
        ],
      },
      {
        lines: [
          "Of all the comrades that e'er I had",
          "They're sorry for my going away",
          "And all the sweethearts that e'er I had",
          "They'd wish me one more day to stay",
        ],
      },
      {
        lines: [
          'But since it fell into my lot',
          'That I should rise and you should not',
          "I'll gently rise and softly call",
          'Good night and joy be with you all',
        ],
      },
    ],
  },
  {
    title: "A Soldier's Song",
    attribution: 'The Irish National Anthem · Peadar Kearney, 1907',
    note: 'Amhrán na bhFiann. The chorus alone is what is sung as the anthem.',
    verses: [
      {
        lines: [
          "We'll sing a song, a soldier's song,",
          'With cheering rousing chorus,',
          'As round our blazing fires we throng,',
          "The starry heavens o'er us;",
          'Impatient for the coming fight,',
          'And as we wait the morning light,',
          'Here in the silence of the night,',
          "We'll chant a Soldier's Song.",
        ],
      },
      {
        chorus: true,
        label: 'Chorus',
        lines: [
          'Soldiers are we, whose lives are pledged to Ireland',
          'Some have come from a land beyond the wave.',
          'Sworn to be free, no more our ancient sire land',
          'Shall shelter the despot or the slave',
          'Tonight we man the Bhearna Bhaoil',
          "In Erin's cause come woe or weal",
          "Mid cannons' roar and rifles peal",
          "We'll chant a soldier's song",
        ],
      },
      {
        lines: [
          'In the valley green, on towering crag,',
          'Our fathers fought before us,',
          "And conquered 'neath the same old flag",
          "That's proudly floating o'er us.",
          "We're children of a fighting race,",
          'That never yet has known disgrace,',
          'And as we march, the foe to face,',
          "We'll chant a Soldier's Song.",
        ],
      },
    ],
  },
  {
    title: "O'Donnell Abú",
    attribution: 'M. J. McCann, 1843',
    note: "A marching song of the O'Donnells of Tyrconnell.",
    verses: [
      {
        lines: [
          'Proudly the note of the trumpet is sounding',
          'Loudly the war cries arise on the gale,',
          'Swiftly the steed by Lough Swilly is bounding',
          "To join the thick squadrons on Samier's Green Vale.",
          'On, every Mountaineer, strangers to flight and fear;',
          'Rush to the standard of dauntless Red Hugh.',
          'Bonnaught and Gallowglass, throng from each mountain pass;',
          "On for old Erin, O'Donnell Abú!",
        ],
      },
      {
        lines: [
          "Princely O'Neill to our aid is advancing",
          'With many a chieftain and warrior clan.',
          'A thousand proud steeds in his vanguard are prancing,',
          "'Neath the Borderers brave from the banks of the Bann.",
          'Many a heart shall quail under its coat of mail;',
          'Deeply the merciless foeman will rue,',
          "When on his ear shall ring, borne on the breeze's wing,",
          "Tyrconnell's dread war cry, O'Donnell Abú!",
        ],
      },
      {
        lines: [
          "Wildly o're Desmond, the war-wolf is howling,",
          'Fearless the eagle sweeps over the plain,',
          'The fox in the streets of the city are prowling,',
          'All who would scare them are banished or slain.',
          'Grasp, every stalwart hand, hackbut and battlebrand,',
          'Pay them all back the deep debt long due.',
          'Norreys and Clifford well, can of Tyrconnell tell,',
          "Onward to glory, O'Donnell Abú!",
        ],
      },
      {
        lines: [
          "Sacred the cause that clan Connell's defending,",
          'The altars we kneel at, the homes of our sires,',
          'Ruthless the ruin the foe is extending',
          "Midnight is red with the plunderer's fires.",
          "On, with O'Donnell then, fight the old fight again,",
          'Sons of Tyrconnell, all valiant and true.',
          "Make the false Saxon feel Erin's avenging steel,",
          "Strike for your country, O'Donnell Abú!",
        ],
      },
    ],
  },
];
