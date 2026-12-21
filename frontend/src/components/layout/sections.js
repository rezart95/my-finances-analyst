/** The signed-in app's destinations, in navigation order. */
export const SECTIONS = [
  {
    id: 'overview',
    label: 'Overview',
    icon: 'overview',
    title: 'Overview',
    description: 'Two years of Bank Millennium spending, read from statements and sorted into categories.',
  },
  {
    id: 'prices',
    label: 'Prices',
    icon: 'prices',
    title: 'Prices',
    description: 'What a typical purchase cost, and how prices moved from 2020 to 2021.',
  },
  {
    id: 'habits',
    label: 'Habits',
    icon: 'habits',
    title: 'Habits',
    description: 'How often I bought, and what the pandemic changed about it.',
  },
  {
    id: 'merchants',
    label: 'Merchants',
    icon: 'merchants',
    title: 'Merchants',
    description: 'Where the money went, shop by shop.',
  },
  {
    id: 'scan',
    label: 'Scan',
    icon: 'scan',
    title: 'Scan a statement',
    description:
      'Upload a Bank Millennium statement as a PDF or a photo. Every transaction is read into a table you can check, correct and export.',
  },
];

export const sectionById = (id) => SECTIONS.find((s) => s.id === id) || SECTIONS[0];
