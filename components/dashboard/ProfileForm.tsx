"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/Toast";

type ProfileData = {
  fullName: string;
  headline: string;
  tagline: string;
  aboutShort: string;
  aboutLong: string;
  location: string;
  email: string;
  phone: string;
  careerGoal: string;
  currentFocus: string;
  availability: string;
  heroCtaText: string;
  heroCtaLink: string;
  profilePhotoUrl: string | null;
  coverImageUrl: string | null;
  resumeUrl: string | null;
  resumeFileName: string | null;
};

async function uploadFile(file: File, category: string, visibility: string) {
  const form = new FormData();
  form.append("file", file);
  form.append("category", category);
  form.append("visibility", visibility);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  if (!res.ok) throw new Error((await res.json()).error || "Upload failed");
  return res.json();
}

export default function ProfileForm({ initial }: { initial: ProfileData }) {
  const [data, setData] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const { show } = useToast();
  const router = useRouter();

  function field(key: keyof ProfileData) {
    return {
      value: (data[key] as string) ?? "",
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setData((d) => ({ ...d, [key]: e.target.value })),
    };
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Save failed");
      show("Profile saved.");
      router.refresh();
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoUpload(kind: "profilePhotoId" | "coverImageId" | "resumeId", category: string, file: File) {
    setUploading(kind);
    try {
      const media = await uploadFile(file, category, "PUBLIC");
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [kind]: media.id }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Save failed");
      const urlKey = kind === "profilePhotoId" ? "profilePhotoUrl" : kind === "coverImageId" ? "coverImageUrl" : "resumeUrl";
      setData((d) => ({ ...d, [urlKey]: media.storageUrl, ...(kind === "resumeId" ? { resumeFileName: media.fileName } : {}) }));
      show("Uploaded.");
      router.refresh();
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setUploading(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Photo + resume uploads */}
      <div className="grid sm:grid-cols-3 gap-5">
        <UploadSlot
          label="Profile photo"
          previewUrl={data.profilePhotoUrl}
          isImage
          busy={uploading === "profilePhotoId"}
          onChange={(f) => handlePhotoUpload("profilePhotoId", "PROFILE_PHOTO", f)}
        />
        <UploadSlot
          label="Cover image"
          previewUrl={data.coverImageUrl}
          isImage
          busy={uploading === "coverImageId"}
          onChange={(f) => handlePhotoUpload("coverImageId", "COVER_IMAGE", f)}
        />
        <UploadSlot
          label="Resume"
          previewUrl={data.resumeUrl}
          fileName={data.resumeFileName}
          busy={uploading === "resumeId"}
          onChange={(f) => handlePhotoUpload("resumeId", "RESUME", f)}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <label className="block">
          <span className="field-label">Full name</span>
          <input className="field-input" {...field("fullName")} />
        </label>
        <label className="block">
          <span className="field-label">Headline</span>
          <input className="field-input" {...field("headline")} placeholder="AI Engineer | Machine Learning" />
        </label>
      </div>

      <label className="block">
        <span className="field-label">Tagline</span>
        <input className="field-input" {...field("tagline")} placeholder="One line under the animated titles" />
      </label>

      <label className="block">
        <span className="field-label">About (short)</span>
        <textarea className="field-textarea !min-h-[70px]" {...field("aboutShort")} />
      </label>

      <label className="block">
        <span className="field-label">About (long — shown on homepage)</span>
        <textarea className="field-textarea" {...field("aboutLong")} />
      </label>

      <div className="grid sm:grid-cols-2 gap-5">
        <label className="block">
          <span className="field-label">Location</span>
          <input className="field-input" {...field("location")} />
        </label>
        <label className="block">
          <span className="field-label">Email (public contact)</span>
          <input className="field-input" {...field("email")} />
        </label>
        <label className="block">
          <span className="field-label">Phone (private)</span>
          <input className="field-input" {...field("phone")} />
        </label>
        <label className="block">
          <span className="field-label">Availability</span>
          <input className="field-input" {...field("availability")} placeholder="Open to internships" />
        </label>
        <label className="block">
          <span className="field-label">Career goal</span>
          <input className="field-input" {...field("careerGoal")} />
        </label>
        <label className="block">
          <span className="field-label">Current focus</span>
          <input className="field-input" {...field("currentFocus")} />
        </label>
        <label className="block">
          <span className="field-label">Hero CTA text</span>
          <input className="field-input" {...field("heroCtaText")} />
        </label>
        <label className="block">
          <span className="field-label">Hero CTA link</span>
          <input className="field-input" {...field("heroCtaLink")} />
        </label>
      </div>

      <button onClick={handleSave} disabled={saving} className="btn-primary self-start">
        {saving ? "Saving…" : "Save profile"}
      </button>
    </div>
  );
}

function UploadSlot({
  label,
  previewUrl,
  fileName,
  isImage,
  busy,
  onChange,
}: {
  label: string;
  previewUrl: string | null;
  fileName?: string | null;
  isImage?: boolean;
  busy: boolean;
  onChange: (file: File) => void;
}) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="rounded-xl border border-dashed border-base-border p-3 flex flex-col items-center gap-2 text-center">
        {isImage && previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewUrl} alt={label} className="h-20 w-20 object-cover rounded-full" />
        ) : previewUrl ? (
          <p className="text-xs text-slate-400 truncate w-full">{fileName ?? "File uploaded"}</p>
        ) : (
          <p className="text-xs text-slate-500">No file yet</p>
        )}
        <label className="btn-ghost !py-1.5 !px-3 text-xs cursor-pointer">
          {busy ? "Uploading…" : previewUrl ? "Replace" : "Upload"}
          <input
            type="file"
            className="hidden"
            disabled={busy}
            onChange={(e) => e.target.files?.[0] && onChange(e.target.files[0])}
          />
        </label>
      </div>
    </div>
  );
}
