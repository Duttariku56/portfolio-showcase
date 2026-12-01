export interface AchievementSeed {
  title: string;
  subtitle: string;
  description: string;
  year: number;
  tag: string;
  url?: string | null;
  display_order: number;
}

export const IDF_CERTIFICATIONS: AchievementSeed[] = [
  {
    title: "AI for Designers",
    subtitle: "Interaction Design Foundation (IxDF)",
    description: "Course certificate in AI-powered design workflows and human-centered AI applications.",
    year: 2024,
    tag: "Certificate",
    display_order: 1,
  },
  {
    title: "Accessibility: How to Design for All",
    subtitle: "Interaction Design Foundation (IxDF)",
    description: "Course certificate in inclusive design practices and accessible product experiences.",
    year: 2024,
    tag: "Certificate",
    display_order: 2,
  },
  {
    title: "UX Management: Strategy and Tactics",
    subtitle: "Interaction Design Foundation (IxDF)",
    description: "Course certificate in UX leadership, strategy, and cross-functional product delivery.",
    year: 2024,
    tag: "Certificate",
    display_order: 3,
  },
  {
    title: "Visual Design: The Ultimate Guide",
    subtitle: "Interaction Design Foundation (IxDF)",
    description: "Completed with distinction - Top 10% in class. August 2024.",
    year: 2024,
    tag: "Certificate",
    display_order: 4,
  },
  {
    title: "Mobile UI Design",
    subtitle: "Interaction Design Foundation (IxDF)",
    description: "Course certificate in mobile interface patterns and responsive product design. August 2024.",
    year: 2024,
    tag: "Certificate",
    display_order: 5,
  },
];
