// Blog posts, kept in code. Facts only, the same ones the book pages state (lib/intros.ts):
// translations, dates and what the app does. No claims about other apps.

export type Post = {
  slug: string
  title: string
  description: string
  date: string // ISO day
  /** Blocks in order: '## ' starts a heading, anything else is a paragraph. */
  body: string[]
  links: { label: string; href: string }[]
}

export const POSTS: Post[] = [
  {
    slug: 'why-the-sacred-shelves-is-free',
    title: 'Why The Sacred Shelves is free',
    description: 'Every holy book on The Sacred Shelves is in the public domain and costs almost nothing to serve. So reading is free, with no ads and no paywall.',
    date: '2026-12-17',
    body: [
      'The Sacred Shelves puts the world’s sacred texts on one set of shelves: the Bible, the Catholic Bible, the Tanakh, the Quran in Arabic and English, the Bhagavad Gita, the Dhammapada, the Tao Te Ching, the Analects and the Book of Mormon.',
      '## The books belong to everyone',
      'Every translation on the site is in the public domain. Nobody is owed a fee for them, and the files are small and served as static pages, so a visit costs almost nothing.',
      '## The rule we follow',
      'Give away every book and everything that costs nothing to run. One optional membership pays for the part that costs money each time it is used, and keeps the project going. Reading is free and always will be. There are no ads and nothing is sold about what you read.',
      '## What the free account is for',
      'A free account turns on highlights, notes, saved verses, reading plans and offline downloads, and keeps them in step across your devices. It also lets you ask Shelby, the owl librarian, what a verse means: 5 answers a day free.',
      'Shelby runs on a paid AI service, so that is the one thing with a price. Sacred Shelves Plus ($4.99 a month or $39.99 a year) raises the limit to 60 answers a day.',
      '## Merch that gives back',
      'There are Sacred Shelves tees, hoodies, mugs and stickers. 25% of merch profit goes to SM-Give, which helps people facing homelessness, struggling parents and underfunded schools.',
    ],
    links: [
      { label: 'Open the library', href: '/read/' },
      { label: 'Create a free account', href: '/account/' },
    ],
  },
  {
    slug: 'read-the-bible-free-four-translations',
    title: 'Read the whole Bible free, in four translations',
    description: 'The Berean Standard Bible, King James Version, New Heart English Bible and American Standard Version, all public domain and free to read on The Sacred Shelves.',
    date: '2026-12-17',
    body: [
      'You can read the whole Bible on The Sacred Shelves in four public domain English translations, and switch between them on any chapter.',
      '## The four translations',
      'The Berean Standard Bible (2023) is the most modern and readable of the four. The King James Version is the 1769 Cambridge text and keeps its 17th century English. The New Heart English Bible and the American Standard Version (1901) round out the set.',
      '## Which one to start with',
      'If the older English slows you down, start with the Berean Standard Bible. If you grew up with the King James, it is one tap away on the same chapter.',
      '## Studying as you read',
      'With a free account you can highlight verses, write notes, save verses and follow a reading plan, and download the Bible to read offline.',
    ],
    links: [
      { label: 'Read the Bible', href: '/read/bible/' },
      { label: 'Reading plans', href: '/plans/' },
    ],
  },
  {
    slug: 'read-the-catholic-bible-douay-rheims-free',
    title: 'Read the Catholic Bible free: Douay-Rheims and the CPDV',
    description: 'The Douay-Rheims in Bishop Challoner’s revision and the Catholic Public Domain Version, both translated from the Latin Vulgate and free to read.',
    date: '2026-12-17',
    body: [
      'The Catholic Bible on The Sacred Shelves comes in two public domain translations, both made from the Latin Vulgate.',
      '## The Douay-Rheims',
      'An English translation of the Vulgate made in the late 1500s and early 1600s, revised by Bishop Richard Challoner in the 1750s. The Challoner text is the one most Catholics know, and it is the one here.',
      '## The Catholic Public Domain Version',
      'A newer translation of the same Latin text, published in 2009. It reads in plainer modern English.',
    ],
    links: [{ label: 'Read the Catholic Bible', href: '/read/catholic/' }],
  },
  {
    slug: 'read-the-quran-arabic-english-free',
    title: 'Read the Quran free, in Arabic and English',
    description: 'The Quran surah by surah, in the Arabic text and Pickthall’s English translation, free to read on The Sacred Shelves.',
    date: '2026-12-17',
    body: [
      'The Quran on The Sacred Shelves shows the Arabic text and an English translation, surah by surah.',
      '## The English translation',
      'The English is Marmaduke Pickthall’s translation, which entered the public domain in the United States in 2026. The digital text comes from the Tanzil Project.',
      '## Reading it here',
      'Pick a surah from the library and read the Arabic and English together. With a free account you can save verses, write notes and download it for offline reading.',
    ],
    links: [{ label: 'Read the Quran', href: '/read/quran/' }],
  },
  {
    slug: 'eastern-classics-gita-dhammapada-tao-te-ching-analects',
    title: 'The Gita, Dhammapada, Tao Te Ching and Analects, free',
    description: 'Four classics of Hindu, Buddhist, Taoist and Confucian thought, in public domain translations by Arnold, Müller and Legge, free to read.',
    date: '2026-12-17',
    body: [
      'Four of the shortest shelves on The Sacred Shelves are some of the most read books in the world.',
      '## The Bhagavad Gita',
      'The English is The Song Celestial by Sir Edwin Arnold (1885), a verse translation, taken from Project Gutenberg.',
      '## The Dhammapada',
      'The Buddha’s sayings in verse, in F. Max Müller’s 1881 translation, taken from Project Gutenberg.',
      '## The Tao Te Ching',
      'All 81 chapters in James Legge’s 1891 translation, taken from Project Gutenberg.',
      '## The Analects',
      'The sayings of Confucius, book by book, in James Legge’s 1893 translation, taken from Project Gutenberg.',
      'All four are in the public domain and free to read, with no ads.',
    ],
    links: [
      { label: 'Bhagavad Gita', href: '/read/gita/' },
      { label: 'Dhammapada', href: '/read/dhammapada/' },
      { label: 'Tao Te Ching', href: '/read/tao-te-ching/' },
      { label: 'Analects', href: '/read/analects/' },
    ],
  },
]

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug)
