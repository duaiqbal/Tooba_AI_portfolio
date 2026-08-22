import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSectionType } from "@/lib/data";
import { resolveSectionKey } from "@/lib/routes";
import ItemForm from "@/components/dashboard/ItemForm";

export default async function EditContentItemPage({ params }: { params: { typeKey: string; id: string } }) {
  const sectionKey = resolveSectionKey(params.typeKey);
  const sectionType = await getSectionType(sectionKey);
  if (!sectionType) notFound();

  const item = await prisma.sectionItem.findUnique({ where: { id: params.id } });
  if (!item || item.sectionTypeId !== sectionType.id) notFound();

  return (
    <div className="max-w-2xl">
      <Link href={`/dashboard/${params.typeKey}`} className="text-sm text-accent-cyan hover:underline">
        ← {sectionType.label}
      </Link>
      <h1 className="font-display text-2xl font-semibold mt-3">Edit {item.title}</h1>

      <div className="glass p-6 md:p-8 mt-6">
        <ItemForm
          typeKey={sectionKey}
          routeSegment={params.typeKey}
          fieldsSchema={sectionType.fieldsSchema as any}
          itemId={item.id}
          initialTitle={item.title}
          initialData={item.data as any}
          initialVisibility={item.visibility as any}
        />
      </div>
    </div>
  );
}
