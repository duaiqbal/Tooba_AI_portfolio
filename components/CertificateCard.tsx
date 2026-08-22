"use client";

import { useState } from "react";
import Image from "next/image";

type MediaLike = { storageUrl: string; fileName: string } | null;

export default function CertificateCard({
  title,
  data,
  image,
  pdf,
}: {
  title: string;
  data: Record<string, any>;
  image: MediaLike;
  pdf: MediaLike;
}) {
  const [showPdf, setShowPdf] = useState(false);

  return (
    <div className="glass overflow-hidden flex flex-col">
      {image?.storageUrl && (
        <div className="relative h-44 w-full bg-base-soft">
          <Image src={image.storageUrl} alt={title} fill className="object-cover" />
        </div>
      )}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-medium text-slate-100">{title}</h3>
        {data?.issuer && <p className="text-sm text-accent-cyan mt-0.5">{data.issuer}</p>}
        <div className="flex flex-wrap gap-2 mt-2 text-xs text-slate-500">
          {data?.date && <span>{new Date(data.date).toLocaleDateString(undefined, { year: "numeric", month: "short" })}</span>}
          {data?.credentialId && <span>· ID: {data.credentialId}</span>}
        </div>
        {Array.isArray(data?.relatedSkills) && data.relatedSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {data.relatedSkills.map((s: string) => (
              <span key={s} className="badge-draft badge !text-[10px]">{s}</span>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-3 mt-4">
          {data?.credentialUrl && (
            <a href={data.credentialUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary !py-1.5 !px-3 text-xs">
              Verify credential ↗
            </a>
          )}
          {pdf?.storageUrl && (
            <button onClick={() => setShowPdf((v) => !v)} className="btn-ghost !py-1.5 !px-3 text-xs">
              {showPdf ? "Hide PDF" : "View PDF"}
            </button>
          )}
        </div>
        {showPdf && pdf?.storageUrl && (
          <iframe src={pdf.storageUrl} className="w-full h-72 mt-4 rounded-lg border border-base-border" title={`${title} certificate PDF`} />
        )}
      </div>
    </div>
  );
}
