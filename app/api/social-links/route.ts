import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

// POST { platform, url } — add a social link
export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireSession();
  } catch (res) {
    return res as Response;
  }
  const { platform, url } = await req.json();
  const profile = await prisma.profile.findUnique({ where: { userId: (session.user as any).id } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const maxOrder = await prisma.socialLink.aggregate({
    where: { profileId: profile.id },
    _max: { order: true },
  });

  const link = await prisma.socialLink.create({
    data: { profileId: profile.id, platform, url, order: (maxOrder._max.order ?? 0) + 1 },
  });
  return NextResponse.json(link, { status: 201 });
}

// PATCH { id, platform?, url?, order? }
export async function PATCH(req: NextRequest) {
  try {
    await requireSession();
  } catch (res) {
    return res as Response;
  }
  const { id, ...updates } = await req.json();
  const link = await prisma.socialLink.update({ where: { id }, data: updates });
  return NextResponse.json(link);
}

// DELETE ?id=...
export async function DELETE(req: NextRequest) {
  try {
    await requireSession();
  } catch (res) {
    return res as Response;
  }
  const id = req.nextUrl.searchParams.get("id")!;
  await prisma.socialLink.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
