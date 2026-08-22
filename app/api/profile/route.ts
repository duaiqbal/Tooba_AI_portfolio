import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

const EDITABLE_FIELDS = [
  "fullName",
  "headline",
  "tagline",
  "aboutShort",
  "aboutLong",
  "location",
  "email",
  "phone",
  "careerGoal",
  "currentFocus",
  "availability",
  "heroCtaText",
  "heroCtaLink",
  "profilePhotoId",
  "coverImageId",
  "resumeId",
] as const;

// GET — the dashboard's own profile (always full detail; auth required, unlike the public site's getProfile()).
export async function GET() {
  let session;
  try {
    session = await requireSession();
  } catch (res) {
    return res as Response;
  }
  const profile = await prisma.profile.findUnique({
    where: { userId: (session.user as any).id },
    include: { profilePhoto: true, coverImage: true, resume: true, socialLinks: { orderBy: { order: "asc" } } },
  });
  return NextResponse.json(profile);
}

// PATCH — partial update of any editable profile field.
export async function PATCH(req: NextRequest) {
  let session;
  try {
    session = await requireSession();
  } catch (res) {
    return res as Response;
  }

  const body = await req.json();
  const data: Record<string, any> = {};
  for (const key of EDITABLE_FIELDS) {
    if (body[key] !== undefined) data[key] = body[key];
  }

  const userId = (session.user as any).id;
  const profile = await prisma.profile.upsert({
    where: { userId },
    update: data,
    create: { userId, fullName: body.fullName || "Your Name", ...data },
  });

  return NextResponse.json(profile);
}
