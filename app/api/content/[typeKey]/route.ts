import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

// GET /api/content/certification        -> public visitor: only PUBLIC items
// GET /api/content/certification?admin=1 -> dashboard: all items (requires session)
export async function GET(req: NextRequest, { params }: { params: { typeKey: string } }) {
  const isAdminView = req.nextUrl.searchParams.get("admin") === "1";
  if (isAdminView) {
    try {
      await requireSession();
    } catch (res) {
      return res as Response;
    }
  }

  const sectionType = await prisma.sectionType.findUnique({ where: { key: params.typeKey } });
  if (!sectionType) return NextResponse.json({ error: "Unknown content type" }, { status: 404 });

  const items = await prisma.sectionItem.findMany({
    where: {
      sectionTypeId: sectionType.id,
      ...(isAdminView ? {} : { visibility: "PUBLIC" }),
    },
    include: { media: { include: { media: true } } },
    orderBy: { order: "asc" },
  });

  return NextResponse.json({ sectionType, items });
}

// POST /api/content/[typeKey] — create a new item of this type. Auth required.
export async function POST(req: NextRequest, { params }: { params: { typeKey: string } }) {
  let session;
  try {
    session = await requireSession();
  } catch (res) {
    return res as Response;
  }

  const sectionType = await prisma.sectionType.findUnique({ where: { key: params.typeKey } });
  if (!sectionType) return NextResponse.json({ error: "Unknown content type" }, { status: 404 });

  const body = await req.json();
  // TODO: validate body.data against sectionType.fieldsSchema with Zod before saving —
  // this is the seam mentioned in schema.prisma's design note.

  const maxOrder = await prisma.sectionItem.aggregate({
    where: { sectionTypeId: sectionType.id },
    _max: { order: true },
  });

  const item = await prisma.sectionItem.create({
    data: {
      userId: (session.user as any).id,
      sectionTypeId: sectionType.id,
      title: body.title,
      data: body.data ?? {},
      visibility: body.visibility ?? "DRAFT",
      order: (maxOrder._max.order ?? 0) + 1,
    },
  });

  return NextResponse.json(item, { status: 201 });
}
