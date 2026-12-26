export interface AmaItem {
  id: string;
  date: string;
  isoDate: string;
  question: string;
  answer: string;
  initialLikes: number;
}

export const AMA_ITEMS: AmaItem[] = [
  {
    id: "bottom-pot-evolution",
    date: "Dec 20, 2026",
    isoDate: "2026-12-20",
    question: "How did Bottom Pot go from a quick Google scraper to a full Postgres job search engine?",
    answer:
      "Version one was a Playwright script firing parameterized Google queries at Greenhouse and Ashby because job boards kept sending me to dead links. That worked for me locally, then broke the second other people wanted instant search. Moving ingestion to twice-daily background workers and indexing 12 platforms into Postgres with explicit country eligibility rules turned a fragile script into something people can actually use.",
    initialLikes: 18,
  },
  {
    id: "siwes-krones",
    date: "Dec 06, 2026",
    isoDate: "2026-12-06",
    question: "What surprised you most during your SIWES internship at Krones LCS Center West Africa?",
    answer:
      "How much real operational friction sits in boring places. One week I was reconciling SAP sales orders against POs in the warehouse; the next I was imaging ThinkPads with OSDCloud and building Camera Monitor so the IT team didn't have to check IP cameras by hand. Shipping software for non-engineers on locked-down Windows machines teaches you discipline faster than toy projects ever will.",
    initialLikes: 23,
  },
  {
    id: "fragrance-rotation",
    date: "Nov 28, 2026",
    isoDate: "2026-11-28",
    question: "What's your current fragrance rotation for warm Lagos and Osogbo weather?",
    answer:
      "High humidity kills heavy sweet scents fast, so I lean toward bright citrus, tea, and mineral profiles. Right now that's Nishane Wulong Cha for clean oolong and yuzu freshness, Terre d'Hermes Eau Givree when it's scorching outside, and Bleu de Chanel EDP whenever I want something quiet and dependable.",
    initialLikes: 31,
  },
  {
    id: "obsidian-publishing",
    date: "Dec 24, 2026",
    isoDate: "2026-12-24",
    question: "Why publish blog posts from Obsidian tags instead of using a hosted CMS?",
    answer:
      "Every time publishing requires opening a separate dashboard, formatting blocks twice, and wrangling API tokens, I stop writing. All my rough technical notes already live in Obsidian. Treating a 'published' tag as the single switch keeps writing friction near zero and lets every page compile to static HTML on Vercel.",
    initialLikes: 15,
  },
  {
    id: "cs-and-ml-balance",
    date: "Nov 14, 2026",
    isoDate: "2026-11-14",
    question: "How are you preparing for a 2027 ML or data systems internship in your third year of CS?",
    answer:
      "Two tracks side by side. First, fundamentals without shortcuts: tracing data structures and algorithms by hand and doing no-AI rebuild drills so I actually own the code I write. Second, shipping real systems end-to-end with tests, databases, and clean docs, then writing openly about what broke along the way.",
    initialLikes: 27,
  },
  {
    id: "why-build-daybreak",
    date: "Dec 12, 2026",
    isoDate: "2026-12-12",
    question: "Why build Daybreak instead of just reading Medium emails in Gmail?",
    answer:
      "Gmail isn't built for long-form reading, and Medium's web pages kept pulling me out of focus with banners and modals. Building an IMAP ingestion worker and a sparse offline reader solved an annoyance I hit every morning and gave me an excuse to learn Turso, Drizzle, and service worker caching properly.",
    initialLikes: 14,
  },
];
