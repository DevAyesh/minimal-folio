// Curated from DevAyesh's GitHub toolbox and recurring repository dependencies.
export const stackGroups = {
  languages: ["TypeScript", "JavaScript", "Python", "Java"],
  frontend: ["React", "Next.js", "Tailwind CSS"],
  backend: ["Node.js", "Express", "FastAPI", "Django"],
  databases: ["PostgreSQL", "MongoDB", "MySQL", "Redis"],
  "data & machine learning": ["pandas", "scikit-learn", "Streamlit"],
  "development & deployment": ["Git", "Docker", "GitHub Actions", "Linux"],
} as const;

export const mainStack = [
  ...stackGroups.languages,
  ...stackGroups.frontend,
  "Node.js",
  "Express",
  "FastAPI",
  "PostgreSQL",
  "MongoDB",
  "Docker",
] satisfies (typeof stackGroups)[keyof typeof stackGroups][number][];
