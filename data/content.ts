// All site content lives here. Edit this file to update the portfolio —
// no component changes needed.

export type Link = { label: string; href: string };

export type Project = {
  slug: string;
  name: string;
  repo: string;
  stack: string[];
  description: string;
  /** Files in /public/videos. If the mp4 is missing at build time, a "Video coming soon" card is shown. */
  video: { src: string; poster: string };
  accent: "coral" | "cobalt" | "sun";
};

export type Experience = {
  org: string;
  role: string;
  location: string;
  period: string;
  points: string[];
};

export type SkillGroup = { name: string; color: "coral" | "cobalt" | "sun" | "mint" | "lilac" | "ink"; items: string[] };

export const site = {
  name: "Rishika Jajodia",
  title: "Rishika Jajodia · Portfolio",
  tagline: "Computer science student building full-stack apps, network simulations and edge AI",
  description:
    "Portfolio of Rishika Jajodia, a computer science student building full-stack apps, network simulations and edge AI.",
  /** Set this to your Vercel / custom domain so Open Graph links are absolute. */
  url: "https://rishikajajodia.vercel.app",
  email: "rishikajajodia@gmail.com",
  links: {
    github: "https://github.com/rishikajajodia3",
    linkedin: "https://www.linkedin.com/in/rishikajajodia/",
    resume: "/resume.pdf",
  },
  contactLine: "Have a project, a role or just a fun idea? My inbox is open, come say hi!",
};

/** Colours for the hand-drawn character. Tweak to match your look. */
export const character = {
  skin: "#E2A882",
  skinShade: "#C98B68",
  hair: "#3A2420",
  hairShade: "#241410",
  hairHighlight: "#73493A",
  iris: "#4A2C1E",
  top: "#2F5BEA", // outfit: cobalt sweater
  topShade: "#2347BF",
  glasses: false,
};

export const projects: Project[] = [
  {
    slug: "resqnet",
    name: "ResQNet",
    repo: "https://github.com/rishikajajodia3/ResQNet",
    stack: ["Python", "C++", "Sionna RT", "ns-3", "React"],
    description:
      "A digital twin for disaster response. It ray-traces drone-to-survivor links with Sionna RT, checks each drone move in ns-3, and repositions UAVs to restore coverage. In one simulated Dharavi session, coverage went from 37% to 73%.",
    video: { src: "/videos/resqnet.mp4", poster: "/videos/resqnet.jpg" },
    accent: "coral",
  },
  {
    slug: "pulseops",
    name: "PulseOps",
    repo: "https://github.com/rishikajajodia3/PulseOps",
    stack: ["Next.js 15", "TypeScript", "PostgreSQL", "Prisma", "Auth.js"],
    description:
      "A cron job monitor. Jobs ping a heartbeat URL, and a background checker opens incidents and sends email alerts when a ping is late. It has a rate-limited API, middleware auth, and 25 unit and 10 integration tests.",
    video: { src: "/videos/pulseops.mp4", poster: "/videos/pulseops.jpg" },
    accent: "cobalt",
  },
  {
    slug: "craneiq",
    name: "CraneIQ",
    repo: "https://github.com/rishikajajodia3/CraneIQ",
    stack: ["Python", "OpenCV", "MediaPipe", "Scikit-learn", "Streamlit"],
    description:
      "An edge AI safety layer. It reads a rigger's hand signal from a camera, classifies it with MediaPipe landmarks and a Random Forest, and raises an alert when the crane operator's action doesn't match.",
    video: { src: "/videos/craneiq.mp4", poster: "/videos/craneiq.jpg" },
    accent: "sun",
  },
];

export const experience: Experience[] = [
  {
    org: "Cherry+ Network",
    role: "Web Development Manager",
    location: "SRM Institute of Science and Technology",
    period: "Oct 2024 – May 2026",
    points: [
      "Developed the club's Hybrid Escape Room website, supporting 800+ registrations.",
      "Led a 16-member development team, assigning tasks and reviewing pull requests.",
      "Oversaw internal systems including the club ERP recruitment portal.",
      "Mentored junior developers and interns through technical onboarding.",
    ],
  },
  {
    org: "Indian Poker Association",
    role: "Frontend Developer (PWA)",
    location: "Remote",
    period: "Nov 2025 – Dec 2025",
    points: [
      "Developed responsive, reusable PWA components using Next.js, TypeScript and Tailwind CSS.",
      "Coordinated frontend task allocation within the web team.",
    ],
  },
];

export const skills: SkillGroup[] = [
  { name: "Languages", color: "coral", items: ["TypeScript", "JavaScript", "Python", "SQL", "C++"] },
  { name: "Frontend", color: "cobalt", items: ["React", "Next.js", "HTML", "CSS", "Tailwind"] },
  { name: "Backend & databases", color: "sun", items: ["Node.js", "Flask", "PostgreSQL", "MongoDB", "Prisma"] },
  { name: "AI/ML", color: "mint", items: ["Scikit-learn", "OpenCV", "MediaPipe", "RAG", "LLM agents"] },
  { name: "Simulation", color: "lilac", items: ["ns-3", "Sionna RT"] },
  { name: "Tools", color: "ink", items: ["Git", "GitHub", "Postman", "Vercel"] },
];
