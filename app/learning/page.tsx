import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { getProfile, getPublicItems, slugify } from "@/lib/data";

export const revalidate = 0;

export default async function LearningPage() {
  const profile = await getProfile();
  const { items } = await getPublicItems("learning");

  const byCategory = items.reduce<Record<string, typeof items>>((acc, item) => {
    const cat = (item.data as any)?.category || "General";
    acc[cat] = acc[cat] ? [...acc[cat], item] : [item];
    return acc;
  }, {});

  return (
    <>
      <Nav fullName={profile?.fullName ?? "Portfolio"} />
      <main className="section-pad bg-grid-glow min-h-[60vh]">
        <div className="container-page">
          <h1 className="font-display text-3xl md:text-4xl font-semibold mb-2">
            Learning <span className="gradient-text">Lab</span>
          </h1>
          <p className="text-slate-400 mb-10">Topics I&apos;m actively studying, publicly, as I go.</p>

          {items.length === 0 ? (
            <p className="text-slate-500">Nothing public here yet — check back soon.</p>
          ) : (
            <div className="space-y-12">
              {Object.entries(byCategory).map(([category, topics]) => (
                <div key={category}>
                  <h2 className="font-display text-xl font-semibold mb-4 text-accent-cyan">{category}</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    {topics.map((item) => {
                      const data = item.data as any;
                      return (
                        <Link
                          key={item.id}
                          href={`/learning/${slugify(item.title)}`}
                          className="glass card-hover p-6 block"
                        >
                          <div className="flex items-center justify-between">
                            <h3 className="font-medium text-slate-100">{item.title}</h3>
                            {data?.status && <span className="badge-public badge">{data.status}</span>}
                          </div>
                          {data?.notes && <p className="text-sm text-slate-400 mt-2 line-clamp-3">{data.notes}</p>}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer fullName={profile?.fullName ?? ""} email={profile?.email} socialLinks={profile?.socialLinks ?? []} />
    </>
  );
}
