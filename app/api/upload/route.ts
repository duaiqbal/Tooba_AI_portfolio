import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { storage, validateFile } from "@/lib/storage";

// POST /api/upload  (multipart/form-data: file, category, visibility, tags, sectionItemId?, role?)
export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireSession();
  } catch (res) {
    return res as Response;
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  const category = form.get("category") as string; // e.g. "CERTIFICATE_IMAGE"
  const visibility = (form.get("visibility") as string) || "PRIVATE";
  const sectionItemId = form.get("sectionItemId") as string | null;
  const role = form.get("role") as string | null;

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  try {
    validateFile(file.size, file.type);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const uploadResult = await storage.upload({
    buffer,
    fileName: file.name,
    mimeType: file.type,
    isPublic: visibility === "PUBLIC",
  });

  const media = await prisma.media.create({
    data: {
      userId: (session.user as any).id,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      storageProvider: uploadResult.storageProvider,
      storageKey: uploadResult.storageKey,
      storageUrl: uploadResult.storageUrl,
      category: category as any,
      visibility: visibility as any,
    },
  });

  // Optionally attach directly to a content item (e.g. this cert's PDF)
  if (sectionItemId && role) {
    await prisma.sectionItemMedia.create({
      data: { sectionItemId, mediaId: media.id, role },
    });
  }

  return NextResponse.json(media, { status: 201 });
}
