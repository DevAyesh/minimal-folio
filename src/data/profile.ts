export const owner = "Ayesh Madhuranga",
  handle = "DevAyesh",
  github = "https://github.com/" + handle,
  email = "ayeshmaduranga2001@gmail.com",
  linkedin =
    "https://www.linkedin.com/in/ayesh-madhuranga-nawarathna-4b2a33217",
  cv: string = "",
  cat = false;
export const intro = [
  "I’m a full-stack developer intern at Sri Lanka’s Road Development Authority and a final-year IT student at Horizon Campus.",
  "I like building tools I’d use myself. One of them is ReviewPilot, a GitHub app that uses AI to review pull requests.",
  "I’m also exploring DevOps and writing about what I learn, from debugging backend code to deploying apps on AWS.",
];
export const site =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : undefined);
export type Entry = {
  date: string;
  title: string;
  org: string;
  description?: string;
  url?: string;
};
export type Post = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  body: string;
};
export const medium = "https://medium.com/@amnlkk2001";
export const posts: Post[] = [];
export const history: Record<string, Entry[]> = {
  experience: [],
  education: [
    {
      date: "From 2022",
      title: "BSc (Hons) in Information Technology",
      org: "Horizon Campus",
    },
    {
      date: "2018–20",
      title: "G.C.E. Advanced Level · Technology",
      org: "Rajasinghe Central College, Hanwella",
    },
    {
      date: "2012–17",
      title: "G.C.E. Ordinary Level",
      org: "Rajasinghe Central College, Hanwella",
    },
  ],
  certifications: [],
  recommendations: [],
};
export const sections = [
  "projects",
  "experience",
  "stack",
  "education",
  "certifications",
  "blog",
  "recommendations",
];
export const visible = sections.filter((s) => history[s]?.length ?? true);
export const pages = ["", ...visible, "contact"];
