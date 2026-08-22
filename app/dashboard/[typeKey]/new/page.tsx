import { notFound } from "next/navigation";
import Link from "next/link";
import { getSectionType } from "@/lib/data";
import { resolveSectionKey } from "@/lib/routes";
import ItemForm from "@/components/dashboard/ItemForm";

export default async function NewContentItemPage({ params }: { params: { typeKey: string } }) {
  const sectionKey = resolveSectionKey(params.typeKey);
  const sectionType = await getSectionType(sectionKey);
  if (!sectionType) notFound();

  return (
    <div className="max-w-2xl">
      <Link href={`/dashboard/${params.typeKey}`} className="text-sm text-accent-cyan hover:underline">
        ← {sectionType.label}
      </Link>
      <h1 className="font-display text-2xl font-semibold mt-3">New {sectionType.label.replace(/s$/, "")}</h1>

      <div className="glass p-6 md:p-8 mt-6">
        <ItemForm
          typeKey={sectionKey}
          routeSegment={params.typeKey}
          fieldsSchema={sectionType.fieldsSchema as any}
        />
      </div>
    </div>
  );
}
