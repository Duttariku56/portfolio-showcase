import type { ComponentType } from "react";
import { Award, Briefcase, Image, LayoutDashboard, Settings, Sparkles } from "lucide-react";

export interface AdminNavItem {
  label: string;
  to: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  match?: string[];
  children?: Array<{ label: string; to: string }>;
}

export const adminNavItems: AdminNavItem[] = [
  {
    label: "Overview",
    to: "/admin/overview",
    icon: LayoutDashboard,
    match: ["/admin/overview", "/admin/"],
  },
  {
    label: "Work",
    to: "/admin/work",
    icon: Briefcase,
    match: ["/admin/work", "/admin/case-study", "/admin/work-categories"],
    children: [
      { label: "All work", to: "/admin/work" },
      { label: "Categories", to: "/admin/work-categories" },
    ],
  },
  {
    label: "Media",
    to: "/admin/media",
    icon: Image,
    match: ["/admin/media", "/admin/photos", "/admin/hero-images"],
    children: [
      { label: "Media overview", to: "/admin/media" },
      { label: "Photos", to: "/admin/photos" },
      { label: "Hero images", to: "/admin/hero-images" },
    ],
  },
  {
    label: "Skills",
    to: "/admin/skills",
    icon: Sparkles,
    match: ["/admin/skills"],
  },
  {
    label: "Achievements",
    to: "/admin/achievements",
    icon: Award,
    match: ["/admin/achievements"],
  },
  {
    label: "Settings",
    to: "/admin/settings",
    icon: Settings,
    match: ["/admin/settings", "/admin/pages"],
    children: [
      { label: "Site settings", to: "/admin/settings" },
      { label: "Navigation", to: "/admin/pages" },
    ],
  },
];

export function isActive(pathname: string, item: AdminNavItem) {
  return (item.match ?? [item.to]).some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
