import { cache } from "react";
import { prisma } from "./prisma";

export const getProfile = cache(async () => {
  return prisma.profile.findFirst({
    include: {
      profilePhoto: true,
      coverImage: true,
      resume: true,
      animatedTitles: { orderBy: { order: "asc" } },
      socialLinks: { orderBy: { order: "asc" } },
    },
  });
});

export async function getSectionType(key: string) {
  return prisma.sectionType.findUnique({ where: { key } });
}

export async function getAllSectionTypes() {
  return prisma.sectionType.findMany({ orderBy: { order: "asc" } });
}

/** Visitor-facing: only PUBLIC items, and only if the whole section is toggled visible. */
export async function getPublicItems(typeKey: string) {
  const sectionType = await getSectionType(typeKey);
  if (!sectionType || !sectionType.visibleOnPublicSite) {
    return { sectionType, items: [] as Awaited<ReturnType<typeof queryItems>> };
  }
  const items = await queryItems(sectionType.id, { visibility: "PUBLIC" });
  return { sectionType, items };
}

/** Dashboard-facing: every item regardless of visibility. Caller must already be authenticated. */
export async function getAllItemsAdmin(typeKey: string) {
  const sectionType = await getSectionType(typeKey);
  if (!sectionType) return { sectionType, items: [] as Awaited<ReturnType<typeof queryItems>> };
  const items = await queryItems(sectionType.id, {});
  return { sectionType, items };
}

function queryItems(sectionTypeId: string, extraWhere: Record<string, unknown>) {
  return prisma.sectionItem.findMany({
    where: { sectionTypeId, ...extraWhere },
    include: { media: { include: { media: true } } },
    orderBy: { order: "asc" },
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-+|-+$)/g, "") || "item";
}

export async function getPublicItemBySlug(typeKey: string, slug: string) {
  const { sectionType, items } = await getPublicItems(typeKey);
  const item = items.find((i) => slugify(i.title) === slug) ?? null;
  return { sectionType, item };
}

/** Convenience accessor: media attached to an item under a given role, e.g. "screenshot". */
export function mediaByRole(item: { media: { role: string; media: any }[] }, role: string) {
  return item.media.find((m) => m.role === role)?.media ?? null;
}

export async function getDashboardStats() {
  const [sectionTypes, media, allItems] = await Promise.all([
    prisma.sectionType.findMany({ orderBy: { order: "asc" } }),
    prisma.media.count(),
    prisma.sectionItem.findMany({
      select: { id: true, title: true, visibility: true, updatedAt: true, sectionType: { select: { key: true, label: true } } },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const totalItems = allItems.length;
  const publicItems = allItems.filter((i) => i.visibility === "PUBLIC").length;
  const privateItems = allItems.filter((i) => i.visibility === "PRIVATE").length;
  const draftItems = allItems.filter((i) => i.visibility === "DRAFT").length;

  const byType = sectionTypes.map((st) => ({
    key: st.key,
    label: st.label,
    total: allItems.filter((i) => i.sectionType.key === st.key).length,
    public: allItems.filter((i) => i.sectionType.key === st.key && i.visibility === "PUBLIC").length,
  }));

  const profile = await getProfile();
  const profileFields = profile
    ? [profile.fullName, profile.headline, profile.aboutLong, profile.location, profile.email, profile.profilePhotoId]
    : [];
  const filledProfileFields = profileFields.filter(Boolean).length;
  const profileCompletion = profileFields.length
    ? Math.round((filledProfileFields / profileFields.length) * 100)
    : 0;

  // Weight profile completeness against having at least one public item per type.
  const sectionsWithPublicContent = byType.filter((t) => t.public > 0).length;
  const sectionCoverage = sectionTypes.length
    ? Math.round((sectionsWithPublicContent / sectionTypes.length) * 100)
    : 0;
  const portfolioCompletion = Math.round((profileCompletion + sectionCoverage) / 2);

  return {
    totalItems,
    publicItems,
    privateItems,
    draftItems,
    mediaCount: media,
    byType,
    recentActivity: allItems.slice(0, 8),
    portfolioCompletion,
  };
}
