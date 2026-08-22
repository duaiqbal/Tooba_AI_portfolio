// The generic content API (/api/content/[typeKey]) and prisma/seed.ts use
// singular SectionType keys: "project", "certification", "academic_work",
// etc. The dashboard's URLs use friendlier, mostly-plural segments per the
// route checklist (/dashboard/projects, /dashboard/certifications, ...).
// This is the one place that translates between the two, so neither the API
// nor the seed data had to change to get readable URLs.

export const DASHBOARD_ROUTE_TO_TYPE_KEY: Record<string, string> = {
  education: "education",
  experience: "experience",
  projects: "project",
  academic: "academic_work",
  learning: "learning",
  skills: "skill",
  certifications: "certification",
  achievements: "achievement",
  resources: "resource",
};

export const TYPE_KEY_TO_DASHBOARD_ROUTE: Record<string, string> = Object.fromEntries(
  Object.entries(DASHBOARD_ROUTE_TO_TYPE_KEY).map(([route, key]) => [key, route])
);

export function resolveSectionKey(routeSegment: string): string {
  return DASHBOARD_ROUTE_TO_TYPE_KEY[routeSegment] ?? routeSegment;
}

export const DASHBOARD_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: "layout-dashboard" },
  { label: "Profile", href: "/dashboard/profile", icon: "user" },
  { label: "Projects", href: "/dashboard/projects", icon: "folder-code" },
  { label: "Learning", href: "/dashboard/learning", icon: "brain" },
  { label: "Academic", href: "/dashboard/academic", icon: "book" },
  { label: "Experience", href: "/dashboard/experience", icon: "briefcase" },
  { label: "Education", href: "/dashboard/education", icon: "graduation-cap" },
  { label: "Skills", href: "/dashboard/skills", icon: "wrench" },
  { label: "Certifications", href: "/dashboard/certifications", icon: "award" },
  { label: "Achievements", href: "/dashboard/achievements", icon: "trophy" },
  { label: "Resources", href: "/dashboard/resources", icon: "link" },
  { label: "Media Library", href: "/dashboard/media", icon: "image" },
  { label: "Social Links", href: "/dashboard/social", icon: "share-2" },
  { label: "Settings", href: "/dashboard/settings", icon: "settings" },
] as const;
