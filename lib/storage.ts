// ============================================================================
// STORAGE ABSTRACTION
// ----------------------------------------------------------------------------
// Nothing outside this file should know it's Supabase. If you later move to
// S3 or Cloudinary, you implement StorageProvider once more and flip
// `activeProvider` — the API routes and dashboard never change.
// ============================================================================

import { createClient } from "@supabase/supabase-js";

export interface UploadResult {
  storageProvider: string;
  storageKey: string;
  storageUrl: string;
}

export interface StorageProvider {
  upload(params: {
    buffer: Buffer;
    fileName: string;
    mimeType: string;
    isPublic: boolean;
  }): Promise<UploadResult>;
  getSignedUrl(storageKey: string, isPublic: boolean): Promise<string>;
  delete(storageKey: string): Promise<void>;
}

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB — adjust per your needs
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "video/mp4",
];

export function validateFile(fileSize: number, mimeType: string) {
  if (fileSize > MAX_FILE_SIZE_BYTES) {
    throw new Error(`File exceeds ${MAX_FILE_SIZE_BYTES / 1024 / 1024}MB limit`);
  }
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new Error(`File type ${mimeType} is not allowed`);
  }
}

class SupabaseStorageProvider implements StorageProvider {
  private client = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY! // server-side only, never exposed to client
  );
  // Two buckets: one publicly readable, one private (signed URLs only).
  private PUBLIC_BUCKET = "portfolio-public";
  private PRIVATE_BUCKET = "portfolio-private";

  async upload({ buffer, fileName, mimeType, isPublic }: {
    buffer: Buffer; fileName: string; mimeType: string; isPublic: boolean;
  }): Promise<UploadResult> {
    const bucket = isPublic ? this.PUBLIC_BUCKET : this.PRIVATE_BUCKET;
    const key = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.\-_]/g, "_")}`;

    const { error } = await this.client.storage.from(bucket).upload(key, buffer, {
      contentType: mimeType,
      upsert: false,
    });
    if (error) throw new Error(`Upload failed: ${error.message}`);

    const url = isPublic
      ? this.client.storage.from(bucket).getPublicUrl(key).data.publicUrl
      : ""; // private files resolve a signed URL on demand, not stored long-lived

    return { storageProvider: "supabase", storageKey: `${bucket}/${key}`, storageUrl: url };
  }

  async getSignedUrl(storageKey: string, isPublic: boolean): Promise<string> {
    const [bucket, ...rest] = storageKey.split("/");
    const key = rest.join("/");
    if (isPublic) {
      return this.client.storage.from(bucket).getPublicUrl(key).data.publicUrl;
    }
    const { data, error } = await this.client.storage
      .from(bucket)
      .createSignedUrl(key, 60 * 10); // 10-minute signed URL for private files
    if (error) throw new Error(`Could not sign URL: ${error.message}`);
    return data.signedUrl;
  }

  async delete(storageKey: string): Promise<void> {
    const [bucket, ...rest] = storageKey.split("/");
    const key = rest.join("/");
    const { error } = await this.client.storage.from(bucket).remove([key]);
    if (error) throw new Error(`Delete failed: ${error.message}`);
  }
}

export const storage: StorageProvider = new SupabaseStorageProvider();
