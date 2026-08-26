import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
export const dynamic = "force-dynamic";

// GET /api/media?search=&category=&visibility=  — the signed-in owner's full media library.
export async function GET(req: NextRequest) {
  let session;
  try {
    session = await requireSession();
  } catch (res) {
    return res as Response;
  }

  const search = req.nextUrl.searchParams.get("search");
  const category = req.nextUrl.searchParams.get("category");
  const visibility = req.nextUrl.searchParams.get("visibility");

  const media = await prisma.media.findMany({
    where: {
      userId: (session.user as any).id,
      ...(category ? { category: category as any } : {}),
      ...(visibility ? { visibility: visibility as any } : {}),
      ...(search
        ? { OR: [{ fileName: { contains: search, mode: "insensitive" } }, { tags: { has: search } }] }
        : {}),
    },
    orderBy: { uploadedAt: "desc" },
  });

  return NextResponse.json(media);
}
