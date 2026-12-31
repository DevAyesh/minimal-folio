import { github } from "./profile";
type Project = {
  slug: string;
  title: string;
  type: string;
  summary: string;
  tech: string[];
  repo?: string;
  live?: string;
  status?: string;
  notes?: string[];
  image?: string;
  alt?: string;
  draft?: boolean;
};
export const projects: Project[] = [
  {
    slug: "popcorn",
    title: "Popcorn",
    type: "Desktop media library",
    status: "Linux port",
    repo: github + "/Popcorn/tree/feature/linux-support",
    summary:
      "A Linux port of Popcorn that turns local movies and TV shows into a browsable library with built-in playback.",
    tech: ["Rust", "Tauri 2", "GTK 3", "WebKitGTK", "OpenGL", "libmpv"],
    notes: [
      "This fork brings dizzpy’s macOS media library to Linux. Choose a folder of movies and shows, browse posters and episodes, and pick up where you left off.",
      "The Linux player renders video with libmpv and OpenGL beneath a transparent WebKitGTK view. If the embedded player is unavailable, playback opens in a separate GTK window. The build script packages the x86-64 app as a DEB, RPM or portable archive.",
    ],
  },
  {
    slug: "app-struct",
    title: "AppStruct",
    type: "Architecture planning",
    repo: github + "/App-Struct",
    live: "https://app-struct.vercel.app/",
    summary:
      "An AI planning tool that turns an app idea into a technical blueprint covering architecture, data models and APIs.",
    tech: ["React", "Tailwind CSS", "Node.js", "Express", "Gemini"],
    notes: [
      "Choose a web, mobile or cross-platform app, describe what it should do and select a quick overview or a detailed plan. Save the blueprint, duplicate it to explore another approach or export it as Markdown.",
      "An Express endpoint streams Gemini’s response to the React workspace using server-sent events. The document takes shape as the text arrives, with the platform and requested detail level visible alongside it.",
    ],
    image: "/app-struct.webp",
    alt: "AppStruct workspace with platform options, detail level and an app description field",
  },
  {
    slug: "neuroscope",
    title: "NeuroScope",
    type: "Neural network debugger",
    repo: github + "/neuroscope",
    live: "https://neuroscope-omega.vercel.app/",
    summary:
      "An interactive debugger for watching a neural network learn, from individual neuron activations to changes in loss.",
    tech: ["TypeScript", "React", "Next.js", "Canvas API", "Tailwind CSS"],
    notes: [
      "Start with a training preset, pause the simulation and inspect the weights and gradients. Try the dying ReLU or vanishing gradient examples to see where learning stalls.",
      "The network trains in the browser using a TypeScript engine. Canvas draws the network and charts while React handles the controls, so each training step runs locally.",
    ],
    image: "/neuroscope.webp",
    alt: "NeuroScope workspace showing connected neurons, training controls and live charts",
  },
  {
    slug: "reviewpilot",
    title: "ReviewPilot",
    type: "Developer tooling",
    repo: github + "/reviewpilot",
    summary:
      "A GitHub app that reviews changed lines in pull requests and posts inline findings.",
    tech: ["TypeScript", "Redis", "PostgreSQL"],
    notes: [
      "ReviewPilot explains what it checked and what it skipped. Repository settings control which files to ignore and how many comments to post.",
      "The API checks GitHub webhook signatures and queues reviews in Redis. PostgreSQL stores findings and review history for the dashboard.",
    ],
    image: "/review.webp",
    alt: "ReviewPilot dashboard in demo mode with sample reviews, costs and findings",
  },
  {
    slug: "intern-task-manager",
    title: "Intern Task Manager",
    type: "Web application",
    summary:
      "A personal task manager for internship projects, time entries and daily logs.",
    tech: ["PHP", "MySQL", "JavaScript", "HTML", "CSS"],
    draft: true,
  },
].filter((p) => !p.draft);
