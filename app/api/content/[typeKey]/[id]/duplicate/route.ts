import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

// POST /api/content/[typeKey]/[id]/duplicate — copies the item as a new DRAFT at the end of the order.
export async function POST(_req: NextRequest, { params }: { params: { typeKey: string; id: string } }) {
  let session;
  try {
    session = await requireSession();
  } catch (res) {
    return res as Response;
  }

  const original = await prisma.sectionItem.findUnique({ where: { id: params.id } });
  if (!original) return NextResponse.json({ error: "Item not found" }, { status: 404 });

  const maxOrder = await prisma.sectionItem.aggregate({
    where: { sectionTypeId: original.sectionTypeId },
    _max: { order: true },
  });

  const copy = await prisma.sectionItem.create({
    data: {
      userId: (session.user as any).id,
      sectionTypeId: original.sectionTypeId,
      title: `${original.title} (Copy)`,
      data: original.data as any,
      visibility: "DRAFT",
      order: (maxOrder._max.order ?? 0) + 1,
    },
  });

  return NextResponse.json(copy, { status: 201 });
}
