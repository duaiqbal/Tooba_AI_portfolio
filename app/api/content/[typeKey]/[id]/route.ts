import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

// PATCH — edit fields, change visibility, or update `order` (drag-and-drop reorder
// sends { order: <newIndex> } from the dashboard's onDragEnd handler).
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireSession();
  } catch (res) {
    return res as Response;
  }

  const body = await req.json();
  const item = await prisma.sectionItem.update({
    where: { id: params.id },
    data: {
      ...(body.title !== undefined && { title: body.title }),
      ...(body.data !== undefined && { data: body.data }),
      ...(body.visibility !== undefined && { visibility: body.visibility }),
      ...(body.order !== undefined && { order: body.order }),
    },
  });

  return NextResponse.json(item);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireSession();
  } catch (res) {
    return res as Response;
  }
  await prisma.sectionItem.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}
