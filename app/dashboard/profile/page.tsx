import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import ProfileForm from "@/components/dashboard/ProfileForm";

export default async function DashboardProfilePage() {
  const session = await requireSession().catch(() => null);
  if (!session) return null; // middleware + layout already guard this route

  const profile = await prisma.profile.findUnique({
    where: { userId: (session.user as any).id },
    include: { profilePhoto: true, coverImage: true, resume: true },
  });

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold">Profile</h1>
          <p className="text-slate-400 mt-1 text-sm">Your identity, bio, and hero content.</p>
        </div>
        <Link href="/dashboard/profile/titles" className="btn-secondary">
          Manage animated titles →
        </Link>
      </div>

      <div className="glass p-6 md:p-8 mt-6">
        <ProfileForm
          initial={{
            fullName: profile?.fullName ?? "",
            headline: profile?.headline ?? "",
            tagline: profile?.tagline ?? "",
            aboutShort: profile?.aboutShort ?? "",
            aboutLong: profile?.aboutLong ?? "",
            location: profile?.location ?? "",
            email: profile?.email ?? "",
            phone: profile?.phone ?? "",
            careerGoal: profile?.careerGoal ?? "",
            currentFocus: profile?.currentFocus ?? "",
            availability: profile?.availability ?? "",
            heroCtaText: profile?.heroCtaText ?? "",
            heroCtaLink: profile?.heroCtaLink ?? "",
            profilePhotoUrl: profile?.profilePhoto?.storageUrl ?? null,
            coverImageUrl: profile?.coverImage?.storageUrl ?? null,
            resumeUrl: profile?.resume?.storageUrl ?? null,
            resumeFileName: profile?.resume?.fileName ?? null,
          }}
        />
      </div>
    </div>
  );
}
