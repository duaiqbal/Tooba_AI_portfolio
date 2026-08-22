import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllItemsAdmin } from "@/lib/data";
import { resolveSectionKey } from "@/lib/routes";
import ItemList from "@/components/dashboard/ItemList";

export default async function ContentTypeListPage({ params }: { params: { typeKey: string } }) {
  const sectionKey = resolveSectionKey(params.typeKey);
  const { sectionType, items } = await getAllItemsAdmin(sectionKey);

  if (!sectionType) notFound();

  const serializedItems = items.map((i) => ({
    id: i.id,
    title: i.title,
    visibility: i.visibility,
    order: i.order,
    updatedAt: i.updatedAt.toISOString(),
  }));

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold">{sectionType.label}</h1>
          <p className="text-slate-400 mt-1 text-sm">
            {items.length} item{items.length === 1 ? "" : "s"} · {items.filter((i) => i.visibility === "PUBLIC").length} public
          </p>
        </div>
        <Link href={`/dashboard/${params.typeKey}/new`} className="btn-primary">
          + Add {sectionType.label.replace(/s$/, "")}
        </Link>
      </div>

      <div className="mt-8">
        <ItemList typeKey={sectionKey} routeSegment={params.typeKey} items={serializedItems} />
      </div>
    </div>
  );
}
