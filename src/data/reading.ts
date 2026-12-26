export type ReadingTopic =
  | "Systems & Databases"
  | "Machine Learning"
  | "Compilers & OS"
  | "Classics & Craft";

export type ReadingStatus = "Read" | "Reading" | "Implemented" | "Reference";

export interface ReadingItem {
  id: string;
  title: string;
  authors: string;
  topic: ReadingTopic;
  status: ReadingStatus;
  url: string;
  kind: "Book" | "Paper";
  cover?: string;
  note?: string;
}

export const READING_TOPICS: ReadingTopic[] = [
  "Systems & Databases",
  "Machine Learning",
  "Compilers & OS",
  "Classics & Craft",
];

export const READING_ITEMS: ReadingItem[] = [
  {
    id: "ddia",
    title: "Designing Data-Intensive Applications",
    authors: "Martin Kleppmann",
    topic: "Systems & Databases",
    status: "Reading",
    url: "https://dataintensive.net/",
    kind: "Book",
    cover: "/images/books/classic_ddia.webp",
    note: "Changed how I think about indexes, write-ahead logs, and consistency tradeoffs.",
  },
  {
    id: "ostep",
    title: "Operating Systems: Three Easy Pieces",
    authors: "Remzi & Andrea Arpaci-Dusseau",
    topic: "Compilers & OS",
    status: "Reading",
    url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
    kind: "Book",
    cover: "/images/books/classic_ostep.webp",
    note: "Clear, practical explanations of scheduling, virtual memory, and concurrency.",
  },
  {
    id: "crafting-interpreters",
    title: "Crafting Interpreters",
    authors: "Robert Nystrom",
    topic: "Compilers & OS",
    status: "Reference",
    url: "https://craftinginterpreters.com/",
    kind: "Book",
    cover: "/images/books/classic_crafting_interpreters.webp",
    note: "Best example of teaching complex systems cleanly through real working code.",
  },
  {
    id: "sicp",
    title: "Structure and Interpretation of Computer Programs",
    authors: "Harold Abelson, Gerald Jay Sussman",
    topic: "Compilers & OS",
    status: "Reference",
    url: "https://mitpress.mit.edu/9780262510875/structure-and-interpretation-of-computer-programs/",
    kind: "Book",
    cover: "/images/books/classic_sicp.webp",
    note: "Mental models for abstraction, recursion, and language boundaries.",
  },
  {
    id: "geb",
    title: "Gödel, Escher, Bach: An Eternal Golden Braid",
    authors: "Douglas R. Hofstadter",
    topic: "Classics & Craft",
    status: "Reading",
    url: "https://en.wikipedia.org/wiki/G%C3%B6del,_Escher,_Bach",
    kind: "Book",
    cover: "/images/books/classic_geb.webp",
    note: "Formal systems, self-reference, and why representation shapes intelligence.",
  },
  {
    id: "meditations",
    title: "Meditations",
    authors: "Marcus Aurelius",
    topic: "Classics & Craft",
    status: "Read",
    url: "https://classics.mit.edu/Antoninus/meditations.html",
    kind: "Book",
    cover: "/images/books/classic_meditations.webp",
    note: "Short private notes written with zero intention of an audience.",
  },
  {
    id: "taocp",
    title: "The Art of Computer Programming",
    authors: "Donald E. Knuth",
    topic: "Systems & Databases",
    status: "Reference",
    url: "https://www-cs-faculty.stanford.edu/~knuth/taocp.html",
    kind: "Book",
    cover: "/images/books/classic_taocp.webp",
    note: "Dipped into when studying searching, sorting, and exact algorithm analysis.",
  },
  {
    id: "mythical-man-month",
    title: "The Mythical Man-Month",
    authors: "Frederick P. Brooks Jr.",
    topic: "Classics & Craft",
    status: "Read",
    url: "https://en.wikipedia.org/wiki/The_Mythical_Man-Month",
    kind: "Book",
    cover: "/images/books/classic_mythical_man_month.webp",
    note: "Half a century old and still right about conceptual integrity and schedule slips.",
  },
  {
    id: "attention-is-all-you-need",
    title: "Attention Is All You Need",
    authors: "Vaswani et al.",
    topic: "Machine Learning",
    status: "Read",
    url: "https://arxiv.org/abs/1706.03762",
    kind: "Paper",
  },
  {
    id: "raft-paper",
    title: "In Search of an Understandable Consensus Algorithm (Raft)",
    authors: "Diego Ongaro, John Ousterhout",
    topic: "Systems & Databases",
    status: "Read",
    url: "https://raft.github.io/raft.pdf",
    kind: "Paper",
  },
  {
    id: "lsm-tree",
    title: "The Log-Structured Merge-Tree (LSM-Tree)",
    authors: "Patrick O'Neil et al.",
    topic: "Systems & Databases",
    status: "Read",
    url: "https://www.cs.umb.edu/~poneil/lsmtree.pdf",
    kind: "Paper",
  },
  {
    id: "react-paper",
    title: "ReAct: Synergizing Reasoning and Acting in Language Models",
    authors: "Shunyu Yao et al.",
    topic: "Machine Learning",
    status: "Read",
    url: "https://arxiv.org/abs/2210.03629",
    kind: "Paper",
  },
  {
    id: "lora",
    title: "LoRA: Low-Rank Adaptation of Large Language Models",
    authors: "Edward Hu et al.",
    topic: "Machine Learning",
    status: "Read",
    url: "https://arxiv.org/abs/2106.09685",
    kind: "Paper",
  },
  {
    id: "principal-odor-map",
    title: "A Principal Odor Map Unifies Diverse Tasks in Human Olfactory Perception",
    authors: "Brian Lee et al.",
    topic: "Machine Learning",
    status: "Reading",
    url: "https://www.science.org/doi/10.1126/science.ade4401",
    kind: "Paper",
  },
  {
    id: "mapreduce",
    title: "MapReduce: Simplified Data Processing on Large Clusters",
    authors: "Jeffrey Dean, Sanjay Ghemawat",
    topic: "Systems & Databases",
    status: "Read",
    url: "https://static.googleusercontent.com/media/research.google.com/en//archive/mapreduce-osdi04.pdf",
    kind: "Paper",
  },
  {
    id: "beej-guides",
    title: "Beej's Guide to Network Programming",
    authors: "Brian 'Beej Jorgensen' Hall",
    topic: "Compilers & OS",
    status: "Read",
    url: "https://beej.us/guide/bgnet/",
    kind: "Book",
  },
];
