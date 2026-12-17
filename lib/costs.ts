// The motto, applied: every book, and everything that costs nothing to run, is free.
// One optional membership, Sacred Shelves Plus (lib/membership.ts), pays for the AI
// study companion and keeps the project going. Shown on /about/#costs. Detail in COSTS.md.

export const FREE_FEATURES = [
  'Nine holy books: the Bible (four translations), the Catholic Bible, the Tanakh, the Quran in Arabic and English, the Bhagavad Gita, the Dhammapada, the Tao Te Ching, the Analects and the Book of Mormon, readable offline',
  'Search every verse, or jump to any reference',
  'Verse of the day and the verse feed',
  'Highlights (whole verses or just the words you pick), notes and saved verses',
  'Verse images to share on Instagram, TikTok, X and anywhere else',
  'Installing it on your phone like an app',
  'More than 30 reading plans with progress tracking',
  'Cross-references and side-by-side translation comparison',
  'Backing up your notes to a file',
  'An optional account that keeps your highlights, notes and plans on every device',
  'Downloading any book as a plain text file to keep',
  'Five questions a day to Shelby, the AI study companion',
]

export type CostItem = {
  name: string
  whyItCosts: string
  price: string
  status: 'live' | 'planned' | 'not built'
}

export const COST_ITEMS: CostItem[] = [
  {
    name: 'Keeping the app in the app stores',
    whyItCosts: 'Apple charges $99 a year and Google charges $25 once to list an app.',
    price: 'Free to you. Paid by the founder for now.',
    status: 'live',
  },
  {
    name: 'Website hosting',
    whyItCosts: 'The website is plain files, which free hosting plans serve at no cost.',
    price: 'Free',
    status: 'live',
  },
  {
    name: 'Optional accounts that sync your notes across devices',
    whyItCosts: 'Needs a server to hold your notes. Free server plans cover tens of thousands of readers.',
    price: 'Free.',
    status: 'live',
  },
  {
    name: 'Audio Bible',
    whyItCosts: 'Audio files need storage and streaming. The King James readings by LibriVox volunteers are public domain and stream from the Internet Archive, so it costs nothing.',
    price: 'Free. Every Bible chapter has a Listen button.',
    status: 'live',
  },
  {
    name: 'Shelby, the AI study companion',
    whyItCosts: 'Every question asked of an AI model is billed by the AI company, roughly a tenth of a cent each.',
    price: 'Five answers a day free. Sacred Shelves Plus ($4.99 a month or $39.99 a year) gives 60 a day and taps any verse for an explanation. Plus also pays for the app store fees and new work on the app. Every book stays free.',
    status: 'live',
  },
  {
    name: 'NIV, ESV, NLT and other modern translations',
    whyItCosts: 'Publishers own them and set the terms. Some allow free online use in non-commercial apps.',
    price: 'Free wherever the publisher allows it. Otherwise only the publisher’s fee, passed through.',
    status: 'not built',
  },
]
