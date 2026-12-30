export type Platform = "Windows" | "Web" | "CLI" | "iOS" | "Physical";

export const STACK_PLATFORMS: Platform[] = ["Windows", "Web", "CLI", "iOS", "Physical"];

export interface StackItem {
  id: string;
  name: string;
  monogram: string;
  icon?: string;
  darkBadge?: boolean;
  description: string;
  platforms: Platform[];
  url: string;
  initialLikes: number;
}

export type ReadingTopic = "Literature" | "Philosophy" | "Non-Fiction" | "Engineering" | "Design";

export const READING_TOPICS: ReadingTopic[] = [
  "Literature",
  "Philosophy",
  "Non-Fiction",
  "Engineering",
  "Design",
];

export type ReadingStatus = "Read" | "Reading" | "Queued" | "Implemented" | "Reference";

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

export type FindCategory = "Sites" | "Design" | "UI & Motion" | "Tools";

export const FIND_CATEGORIES: FindCategory[] = [
  "Sites",
  "Design",
  "UI & Motion",
  "Tools",
];

export interface FindItem {
  id: string;
  name: string;
  category: FindCategory;
  url: string;
  take: string;
  preview?: string;
}

export interface ChangelogEntry {
  id: string;
  year: string;
  date: string;
  isoDate?: string;
  category: string;
  repo?: string;
  title: string;
  detail: string;
}

export interface ChangelogNoteSection {
  title: string;
  paragraphs: string[];
}

export interface ChangelogContent {
  intro: string[];
  entries: ChangelogEntry[];
  closing: ChangelogNoteSection[];
}

export interface ExperienceItem {
  org: string;
  role: string;
  period: string;
  location: string;
  summary: string;
}

export interface PresentationItem {
  title: string;
  context: string;
  date: string;
  href?: string;
}

export interface SiteLinks {
  github: string;
  twitter: string;
  twitterHandle: string;
  linkedin: string;
  email: string;
}

export interface HomeSectionLink {
  href: string;
  name: string;
  description: string;
}

export interface HomeContent {
  name: string;
  displayName: string;
  handle: string;
  email: string;
  location: string;
  role: string;
  headline: string;
  bio: string;
  summary: string;
  seoDescription: string;
  links: SiteLinks;
  sections: HomeSectionLink[];
}

export interface AboutContent {
  paragraphs: string[];
  experience: ExperienceItem[];
  presentations: PresentationItem[];
}

export interface ProjectMediaItem {
  video?: string;
  videoMp4?: string;
  poster?: string;
  caption?: string;
}

export interface Project {
  slug: string;
  name: string;
  order: number;
  tagline: string;
  status: "Active" | "Shipped" | "Maintenance";
  year: string;
  category: string;
  liveUrl?: string;
  repoUrl?: string;
  storeUrl?: string;
  storeLabel?: string;
  featured: boolean;
  published: boolean;
  summary: string;
  media?: ProjectMediaItem;
  problem: string;
  architecture: string[];
  tradeoffs: string[];
  stack: string[];
  sourceFile: string;
}

export interface NavProject {
  slug: string;
  name: string;
  liveUrl?: string;
}
