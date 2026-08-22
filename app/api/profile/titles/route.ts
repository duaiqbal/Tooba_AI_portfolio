import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

// POST { text: "LLM Engineer" } — add a new rotating title
export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireSession();
  } catch (res) {
    return res as Response;
  }
  const { text } = await req.json();
  const profile = await prisma.profile.findUnique({ where: { userId: (session.user as any).id } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const maxOrder = await prisma.animatedTitle.aggregate({
    where: { profileId: profile.id },
    _max: { order: true },
  });

  const title = await prisma.animatedTitle.create({
    data: { profileId: profile.id, text, order: (maxOrder._max.order ?? 0) + 1 },
  });
  return NextResponse.json(title, { status: 201 });
}

// PATCH { id, text?, enabled?, order? } — edit, toggle, or reorder a title
export async function PATCH(req: NextRequest) {
  try {
    await requireSession();
  } catch (res) {
    return res as Response;
  }
  const { id, ...updates } = await req.json();
  const title = await prisma.animatedTitle.update({ where: { id }, data: updates });
  return NextResponse.json(title);
}

// DELETE ?id=...
export async function DELETE(req: NextRequest) {
  try {
    await requireSession();
  } catch (res) {
    return res as Response;
  }
  const id = req.nextUrl.searchParams.get("id")!;
  await prisma.animatedTitle.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
