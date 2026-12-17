// A short introduction per collection, shown under its chapter list on /read/[c]/.
// Facts only: what the text is, where it comes from, which translation this site
// uses, and where a first-time reader might start. Counts of chapters and verses
// are worked out from the catalog, never typed here.

export type StartPoint = { book: string; chapter: number; why: string }
export type Faq = { q: string; a: string }
export type Intro = {
  title: string // the page heading and search title
  description: string // the search description, under 160 characters
  what: string[] // paragraphs
  start: StartPoint[]
  faq: Faq[]
}

export const INTROS: Record<string, Intro> = {
  bible: {
    description: 'Read the whole Bible free in four public domain translations: the BSB, KJV, NHEB and ASV. No ads; a free account adds notes and offline reading.',
    title: 'Read the Bible free online',
    what: [
      'The Protestant Bible has two parts. The Old Testament holds the Law, the history of Israel, the Psalms and the prophets. The New Testament holds the four Gospels about the life of Jesus, the Acts of the Apostles, the letters of Paul and others, and Revelation.',
      'You can read it here in four public domain English translations: the Berean Standard Bible (2023), a modern and readable one; the King James Version (1769 Cambridge text); the New Heart English Bible; and the American Standard Version (1901). Switch between them on any chapter.',
    ],
    start: [
      { book: 'Mark', chapter: 1, why: 'The shortest Gospel, and a quick way into the life of Jesus.' },
      { book: 'John', chapter: 1, why: 'The Gospel most often suggested to a first-time reader.' },
      { book: 'Genesis', chapter: 1, why: 'Where the whole story begins.' },
      { book: 'Psalms', chapter: 23, why: 'The best-known psalm, short enough to read in a minute.' },
    ],
    faq: [
      { q: 'Which Bible translation is easiest to read?', a: 'Of the four here, the Berean Standard Bible is the most modern. The King James Version keeps its 17th century English.' },
      { q: 'Is the King James Version really free to use?', a: 'Yes. The text here is the 1769 Cambridge edition, which is in the public domain.' },
      { q: 'Can I read it without internet?', a: 'Yes. Once you open a book, it is saved on your device and works offline.' },
    ],
  },
  catholic: {
    description: 'Read the Catholic Bible free, deuterocanonical books included, in the Douay-Rheims and the Catholic Public Domain Version. No ads or account.',
    title: 'Read the Catholic Bible free online',
    what: [
      'The Catholic Bible holds the full Catholic canon, including the deuterocanonical books that Protestant Bibles leave out or print apart: Tobit, Judith, Wisdom, Sirach, Baruch and 1 and 2 Maccabees, along with the longer forms of Esther and Daniel.',
      'Two public domain translations are here: the Douay-Rheims in Bishop Challoner’s revision (1752), the classic English Catholic Bible translated from the Latin Vulgate, and the Catholic Public Domain Version (2009), a newer translation of the same Latin text.',
    ],
    start: [
      { book: 'Matthew', chapter: 5, why: 'The Sermon on the Mount.' },
      { book: 'Luke', chapter: 1, why: 'The annunciation and the Magnificat.' },
      { book: 'Wisdom', chapter: 1, why: 'A deuterocanonical book many readers have never opened.' },
      { book: 'Tobit', chapter: 1, why: 'A short story of faith, family and a journey.' },
    ],
    faq: [
      { q: 'How is the Catholic Bible different from the Protestant Bible?', a: 'It includes the deuterocanonical books (Tobit, Judith, Wisdom, Sirach, Baruch, 1 and 2 Maccabees) and the additions to Esther and Daniel.' },
      { q: 'What is the Douay-Rheims?', a: 'An English translation of the Latin Vulgate made in the late 1500s and early 1600s, revised by Bishop Richard Challoner in the 1750s. The Challoner text is the one most Catholics know.' },
      { q: 'Can I read it without internet?', a: 'Yes. Once you open a book, it is saved on your device and works offline.' },
    ],
  },
  tanakh: {
    description: 'Read the Tanakh, the Hebrew Bible, free in the 1917 JPS English translation: Torah, Prophets and Writings. Works offline, with no ads.',
    title: 'Read the Tanakh free online',
    what: [
      'The Tanakh is the Hebrew Bible. Its name comes from its three parts: Torah (the five books of Moses), Nevi’im (the Prophets) and Ketuvim (the Writings, such as Psalms, Proverbs and Ruth). Jewish tradition counts 24 books; this edition lists them separately, the way English editions usually print them.',
      'The translation is the Jewish Publication Society’s 1917 English Tanakh, the first English translation made by Jewish scholars for American Jews. It is in the public domain.',
    ],
    start: [
      { book: 'Genesis', chapter: 1, why: 'The beginning of the Torah.' },
      { book: 'Exodus', chapter: 20, why: 'The Ten Commandments.' },
      { book: 'Ruth', chapter: 1, why: 'A short book you can read in one sitting.' },
      { book: 'Psalms', chapter: 1, why: 'The opening of the Psalms.' },
    ],
    faq: [
      { q: 'Is the Tanakh the same as the Old Testament?', a: 'It holds the same books, in a different order and arrangement, and Jewish tradition counts them as 24 rather than 39.' },
      { q: 'Which translation is this?', a: 'The Jewish Publication Society Tanakh of 1917, which is in the public domain.' },
      { q: 'Can I read it without internet?', a: 'Yes. Once you open a book, it is saved on your device and works offline.' },
    ],
  },
  quran: {
    description: 'Read the Quran free in Arabic and in Pickthall\u2019s English translation, surah by surah. No ads; a free account adds notes and offline reading.',
    title: 'Read the Quran free online, in Arabic and English',
    what: [
      'The Quran is the holy book of Islam, revealed to the Prophet Muhammad over about 23 years. It is arranged in surahs (chapters) of verses (ayat), from the short opening prayer, Al-Fatiha, to the long surahs that follow and the very short ones at the end.',
      'You can read the Arabic text (Tanzil Project, used verbatim with credit) beside the English of Marmaduke Pickthall’s The Meaning of the Glorious Koran (1930). Pickthall called his work a rendering of the meaning, since many Muslims hold that the Quran itself is only the Arabic.',
    ],
    start: [
      { book: 'Quran', chapter: 1, why: 'Al-Fatiha, the opening, recited in every daily prayer.' },
      { book: 'Quran', chapter: 112, why: 'Al-Ikhlas, four verses on the oneness of God.' },
      { book: 'Quran', chapter: 36, why: 'Ya-Sin, often read on its own.' },
      { book: 'Quran', chapter: 2, why: 'Al-Baqara, the longest surah, if you want to read in order.' },
    ],
    faq: [
      { q: 'Can I read the Quran in Arabic and English side by side?', a: 'Yes. Pick the Arabic text and Pickthall’s English, and switch between them on any surah.' },
      { q: 'Is Pickthall’s translation free to use?', a: 'It entered the public domain in the United States in 2026. The digital text comes from the Tanzil Project.' },
      { q: 'Can I read it without internet?', a: 'Yes. Once you open a surah, it is saved on your device and works offline.' },
    ],
  },
  gita: {
    description: 'Read the Bhagavad Gita free in Edwin Arnold\u2019s The Song Celestial, chapter by chapter. No ads; a free account adds notes and offline reading.',
    title: 'Read the Bhagavad Gita free online',
    what: [
      'The Bhagavad Gita, the "Song of God", is a dialogue between the prince Arjuna and Krishna on a battlefield, just before a war Arjuna does not want to fight. It is part of the Mahabharata, the great Sanskrit epic, and is one of the most read texts of Hinduism.',
      'The English here is The Song Celestial by Sir Edwin Arnold (1885), a verse translation in the public domain, taken from Project Gutenberg.',
    ],
    start: [
      { book: 'Bhagavad Gita', chapter: 2, why: 'Krishna’s first teaching, on duty and the self that does not die.' },
      { book: 'Bhagavad Gita', chapter: 1, why: 'The scene on the battlefield, if you want the whole story.' },
      { book: 'Bhagavad Gita', chapter: 12, why: 'A short chapter on devotion.' },
    ],
    faq: [
      { q: 'Where does the Bhagavad Gita come from?', a: 'It is a section of the Mahabharata, in the book called the Bhishma Parva.' },
      { q: 'Which translation is this?', a: 'Edwin Arnold’s The Song Celestial (1885), which is in the public domain.' },
      { q: 'Can I read it without internet?', a: 'Yes. Once you open it, it is saved on your device and works offline.' },
    ],
  },
  dhammapada: {
    description: 'Read the Dhammapada, the Buddha\u2019s sayings in verse, free in Max M\u00fcller\u2019s translation. No ads; a free account adds notes and offline reading.',
    title: 'Read the Dhammapada free online',
    what: [
      'The Dhammapada is a collection of the Buddha’s sayings in short verses, grouped into chapters by theme: the mind, anger, the wise, happiness and more. It belongs to the Pali Canon of Theravada Buddhism and is one of the best-loved Buddhist texts.',
      'The translation is by F. Max Müller (1881), in the public domain, taken from Project Gutenberg.',
    ],
    start: [
      { book: 'Dhammapada', chapter: 1, why: 'The Twin Verses, which open with "All that we are is the result of what we have thought."' },
      { book: 'Dhammapada', chapter: 3, why: 'Verses on the mind.' },
      { book: 'Dhammapada', chapter: 15, why: 'Verses on happiness.' },
    ],
    faq: [
      { q: 'How long is the Dhammapada?', a: 'It is short: a few hundred verses that most people can read in an evening.' },
      { q: 'Which translation is this?', a: 'F. Max Müller’s 1881 translation, which is in the public domain.' },
      { q: 'Can I read it without internet?', a: 'Yes. Once you open it, it is saved on your device and works offline.' },
    ],
  },
  'tao-te-ching': {
    description: 'Read the Tao Te Ching free in James Legge\u2019s translation, all 81 chapters. No ads; a free account adds notes and offline reading.',
    title: 'Read the Tao Te Ching free online',
    what: [
      'The Tao Te Ching is a short classic of Chinese philosophy, traditionally credited to Laozi. Its brief chapters describe the Tao, the way of things, and a life of simplicity, humility and doing without forcing. It is the founding text of Taoism.',
      'The translation is by James Legge (1891), in the public domain, taken from Project Gutenberg.',
    ],
    start: [
      { book: 'Tao Te Ching', chapter: 1, why: 'The famous opening on the Tao that can be named.' },
      { book: 'Tao Te Ching', chapter: 8, why: 'On water, which benefits all things and does not strive.' },
      { book: 'Tao Te Ching', chapter: 11, why: 'On the usefulness of what is empty.' },
    ],
    faq: [
      { q: 'Who wrote the Tao Te Ching?', a: 'Tradition credits Laozi, a sage of ancient China. Scholars debate how and when the text came together.' },
      { q: 'How long does it take to read?', a: 'Its chapters are very short; the whole book fits in an hour or two.' },
      { q: 'Can I read it without internet?', a: 'Yes. Once you open it, it is saved on your device and works offline.' },
    ],
  },
  analects: {
    description: 'Read the Analects of Confucius free in James Legge\u2019s translation, book by book. No ads; a free account adds notes and offline reading.',
    title: 'Read the Analects of Confucius free online',
    what: [
      'The Analects are the sayings of Confucius and his disciples, gathered by his followers after his death. In short passages they talk about learning, goodness, ritual, family and how to govern well. They are the central text of Confucianism.',
      'The translation is by James Legge (1893), in the public domain, taken from Project Gutenberg.',
    ],
    start: [
      { book: 'Book 1', chapter: 1, why: 'The opening, on the pleasure of learning.' },
      { book: 'Book 2', chapter: 1, why: 'On governing by virtue.' },
      { book: 'Book 4', chapter: 1, why: 'Sayings on goodness (ren).' },
    ],
    faq: [
      { q: 'Did Confucius write the Analects?', a: 'No. His disciples and their students collected his sayings after his death.' },
      { q: 'Which translation is this?', a: 'James Legge’s 1893 translation, which is in the public domain.' },
      { q: 'Can I read it without internet?', a: 'Yes. Once you open it, it is saved on your device and works offline.' },
    ],
  },
  'book-of-mormon': {
    description: 'Read the Book of Mormon free, from 1 Nephi to Moroni, in a public domain text. No ads; a free account adds notes and offline reading.',
    title: 'Read the Book of Mormon free online',
    what: [
      'The Book of Mormon was published by Joseph Smith in 1830 and is scripture for The Church of Jesus Christ of Latter-day Saints and other churches of the Latter Day Saint movement, read alongside the Bible. It tells of peoples in the ancient Americas, from 1 Nephi to Moroni.',
      'The text here is in the public domain, taken from Project Gutenberg.',
    ],
    start: [
      { book: '1 Nephi', chapter: 1, why: 'Where the book begins.' },
      { book: '3 Nephi', chapter: 11, why: 'The account of Christ visiting the Americas.' },
      { book: 'Moroni', chapter: 10, why: 'The closing chapter.' },
    ],
    faq: [
      { q: 'Is the Book of Mormon free to read?', a: 'Yes. The text is in the public domain, and this site is free to read with no ads.' },
      { q: 'How many books does it have?', a: 'Fifteen, from 1 Nephi to Moroni.' },
      { q: 'Can I read it without internet?', a: 'Yes. Once you open a book, it is saved on your device and works offline.' },
    ],
  },
}
