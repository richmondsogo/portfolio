export const SITE = {
  name: "Richmond Olorunsogo",
  displayName: "Richmond Olorunsogo.",
  handle: "richmondsogo",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://richmondsogo.vercel.app",
  email: "richmondsogo@gmail.com",
  location: "Lagos & Osogbo, Nigeria",
  role: "Computer Science Undergraduate",
  headline: "Computer Science Undergraduate building backend systems, data pipelines, and applied ML tools.",
  bio: "I'm a third-year computer science undergraduate at Osun State University building backend systems, data pipelines, and applied machine learning tools. Outside coursework and code, I read quite a bit and have a thing for fragrances.",
  seoDescription:
    "Richmond Olorunsogo is a Computer Science undergraduate at Osun State University building backend systems, search pipelines, browser extensions, and applied ML software. Creator of Bottom Pot, Daybreak, Canji, and Pseudo-Scribe.",
  avatar: "/images/avatar.webp",
  avatarFallback: "/images/avatar.png",
  links: {
    github: "https://github.com/richmondsogo",
    twitter: "https://x.com/richmondsogoo",
    twitterHandle: "@richmondsogoo",
    linkedin: "https://www.linkedin.com/in/richmondsogo/",
    email: "mailto:richmondsogo@gmail.com",
    rss: "/writing/rss.xml",
  },
} as const;

export interface ExperienceItem {
  org: string;
  role: string;
  period: string;
  location: string;
  summary: string;
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    org: "Krones LCS Center West Africa",
    role: "IT & Supply Chain Intern (SIWES)",
    period: "Sep - Nov '26",
    location: "Lagos",
    summary:
      "Rotated across IT infrastructure and Materials Management. Built and presented Camera Monitor for facility IP camera fleets, imaged ThinkPad laptops with OSDCloud, reconciled SAP sales orders against POs, and worked on Power Automate approval flows.",
  },
  {
    org: "Dalinksride Communications",
    role: "Backend Intern",
    period: "Aug - Oct '25",
    location: "Lagos",
    summary:
      "Supported live backend operations, debugged service issues, and helped maintain exam infrastructure for ICT certification assessments.",
  },
  {
    org: "Osun State University",
    role: "B.Sc. Computer Science (Third Year, First Class)",
    period: "2024 - 2028",
    location: "Osogbo",
    summary:
      "Focused on data structures, algorithms, operating systems, databases, computer networks, and applied machine learning.",
  },
];

export interface PresentationItem {
  title: string;
  context: string;
  date: string;
  href?: string;
}

export const PRESENTATIONS: PresentationItem[] = [
  {
    title: "SIWES Technical Defense: IT Infrastructure & Supply Chain Operations",
    context: "Osun State University, CS Department",
    date: "Dec '26",
  },
  {
    title: "Camera Monitor: Offline ICMP Uptime Monitoring for Facility Camera Fleets",
    context: "Krones LCS Center West Africa Management Review",
    date: "Nov '26",
    href: "/projects/camera-ping",
  },
  {
    title: "Transforming Magboro through ICT: Present Impact and Infrastructure Gaps",
    context: "Information Technology for Development Seminar",
    date: "Jun '25",
  },
];
