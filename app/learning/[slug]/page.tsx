import { notFound } from "next/navigation";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { getProfile, getPublicItemBySlug } from "@/lib/data";

export const revalidate = 0;

export default async function LearningTopicPage({ params }: { params: { slug: string } }) {
  const profile = await getProfile();
  const { item } = await getPublicItemBySlug("learning", params.slug);

  if (!item) notFound();
  const data = item.data as any;

  return (
    <>
      <Nav fullName={profile?.fullName ?? "Portfolio"} />
      <main className="section-pad bg-grid-glow">
        <div className="container-page max-w-3xl">
          <Link href="/learning" className="text-sm text-accent-cyan hover:underline">← Learning Lab</Link>

          <div className="flex items-center gap-3 mt-4">
            <h1 className="font-display text-3xl md:text-4xl font-semibold">{item.title}</h1>
            {data?.status && <span className="badge-public badge">{data.status}</span>}
          </div>
          {data?.category && <p className="text-slate-500 mt-1">{data.category}</p>}

          {data?.notes && (
            <div className="glass p-6 md:p-8 mt-8">
              <h2 className="font-display text-lg font-semibold mb-3">Notes</h2>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{data.notes}</p>
            </div>
          )}

          {data?.resources && (
            <div className="glass p-6 md:p-8 mt-6">
              <h2 className="font-display text-lg font-semibold mb-3">Resources</h2>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{data.resources}</p>
            </div>
          )}

          {Array.isArray(data?.relatedProjects) && data.relatedProjects.length > 0 && (
            <div className="glass p-6 md:p-8 mt-6">
              <h2 className="font-display text-lg font-semibold mb-3">Related Projects</h2>
              <div className="flex flex-wrap gap-2">
                {data.relatedProjects.map((p: string) => (
                  <span key={p} className="badge-draft badge">{p}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer fullName={profile?.fullName ?? ""} email={profile?.email} socialLinks={profile?.socialLinks ?? []} />
    </>
  );
}
