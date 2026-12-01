export type SkillTier = "primary" | "standard" | "tools" | "industries";

export interface SkillCategoryMeta {
  label: string;
  description: string;
  tier: SkillTier;
  sortOrder: number;
}

export const SKILL_CATEGORIES: SkillCategoryMeta[] = [
  {
    label: "Core Strengths",
    description: "How I approach complex product problems across platforms and stakeholders.",
    tier: "primary",
    sortOrder: 1,
  },
  {
    label: "UX Process",
    description: "End-to-end delivery from strategy through high-fidelity prototypes.",
    tier: "primary",
    sortOrder: 2,
  },
  {
    label: "Research & Testing",
    description: "Evidence-building through interviews, testing, and synthesis.",
    tier: "primary",
    sortOrder: 3,
  },
  {
    label: "Design Systems",
    description: "Scalable UI foundations, tokens, and accessible component libraries.",
    tier: "standard",
    sortOrder: 4,
  },
  {
    label: "AI Design",
    description: "Human-centered patterns for AI-powered products and LLM workflows.",
    tier: "standard",
    sortOrder: 5,
  },
  {
    label: "AI Tools & Vibe-Coding",
    description: "Rapid prototyping with AI-assisted design and vibe-coding tools.",
    tier: "tools",
    sortOrder: 6,
  },
  {
    label: "Design Tools",
    description: "Day-to-day tools for design, collaboration, and presentation.",
    tier: "tools",
    sortOrder: 7,
  },
  {
    label: "Industries",
    description: "Domains where I've designed for regulated and high-stakes workflows.",
    tier: "industries",
    sortOrder: 8,
  },
];

export interface SkillSeed {
  name: string;
  category: string;
  display_order: number;
}

function skills(category: string, names: string[], startOrder = 0): SkillSeed[] {
  return names.map((name, i) => ({
    name,
    category,
    display_order: startOrder + i,
  }));
}

export const RESUME_SKILLS: SkillSeed[] = [
  ...skills("AI Design", [
    "AI-powered product design",
    "AI behaviors",
    "AI design patterns",
    "LLM-driven workflows",
    "AI content generation",
    "Prompt design for design tools",
    "Human-centered AI",
  ]),
  ...skills("AI Tools & Vibe-Coding", [
    "Figma Make",
    "Stitch",
    "Antigravity",
    "Claude",
    "ChatGPT",
    "Lovable",
    "Bolt",
    "Cursor",
  ]),
  ...skills("Design Tools", [
    "Figma (Advanced)",
    "FigJam",
    "Adobe XD",
    "Sketch",
    "Adobe Creative Suite",
    "Miro",
    "Notion",
    "Invision",
    "Jitter",
    "Rotato",
    "Loom",
  ]),
  ...skills("Design Systems", [
    "Component libraries",
    "Figma variants",
    "Design tokens",
    "Auto-layout",
    "Interaction design",
    "Documentation",
    "Responsive & mobile-first design",
    "Accessibility (WCAG 2.1 AA)",
  ]),
  ...skills("UX Process", [
    "End-to-end UX",
    "UX strategy",
    "Experience design (XD)",
    "Wireframes",
    "Storyboards",
    "User flows",
    "Process flows",
    "High-fidelity prototypes",
    "Design walkthroughs",
    "Animations in Figma",
  ]),
  ...skills("Research & Testing", [
    "Stakeholder interviews",
    "User interviews",
    "Usability testing",
    "A/B testing",
    "Persona creation",
    "User journey mapping",
    "Heuristic evaluation",
    "Surveys",
    "Focus groups",
    "Ethnographic research",
  ]),
  ...skills("Core Strengths", [
    "Systems thinking",
    "Multi-platform design",
    "Complex workflows",
    "Enterprise UX",
    "Information architecture",
    "Data visualization",
    "Business vs user tradeoffs",
    "Agile UX",
    "Lean UX",
  ]),
  ...skills("Industries", [
    "Insurance",
    "Fintech-adjacent regulated products",
    "B2B",
    "B2C",
    "Wellness",
    "Healthcare",
    "HRMS",
    "E-commerce",
  ]),
];

export const MARQUEE_HIGHLIGHTS = [
  "PRODUCT DESIGN",
  "UX RESEARCH",
  "DESIGN SYSTEMS",
  "AI DESIGN",
  "HEALTHCARE UX",
  "ENTERPRISE UX",
  "FIGMA",
  "HUMAN-CENTERED AI",
  "PROTOTYPING",
  "ACCESSIBILITY",
];

export function getCategoryMeta(category: string): SkillCategoryMeta {
  return (
    SKILL_CATEGORIES.find((c) => c.label === category) ?? {
      label: category,
      description: "",
      tier: "standard",
      sortOrder: 99,
    }
  );
}

export function categorySortIndex(category: string): number {
  return getCategoryMeta(category).sortOrder;
}
