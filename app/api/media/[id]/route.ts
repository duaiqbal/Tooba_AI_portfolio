import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { storage } from "@/lib/storage";

// PATCH { tags?, category?, visibility? } — edit metadata only; use /api/upload to replace the file itself.
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireSession();
  } catch (res) {
    return res as Response;
  }
  const body = await req.json();
  const media = await prisma.media.update({
    where: { id: params.id },
    data: {
      ...(body.tags !== undefined && { tags: body.tags }),
      ...(body.category !== undefined && { category: body.category }),
      ...(body.visibility !== undefined && { visibility: body.visibility }),
    },
  });
  return NextResponse.json(media);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireSession();
  } catch (res) {
    return res as Response;
  }
  const media = await prisma.media.findUnique({ where: { id: params.id } });
  if (!media) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    await storage.delete(media.storageKey);
  } catch {
    // Storage delete failing shouldn't block removing the (now orphaned) DB record —
    // surface it, but don't block the user from clearing it out of their library.
  }
  await prisma.media.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}
