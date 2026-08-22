import Link from "next/link";
import Image from "next/image";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { getProfile, getPublicItems, mediaByRole, slugify } from "@/lib/data";

export const revalidate = 0;

export default async function ProjectsPage() {
  const profile = await getProfile();
  const { items } = await getPublicItems("project");

  return (
    <>
      <Nav fullName={profile?.fullName ?? "Portfolio"} />
      <main className="section-pad bg-grid-glow min-h-[60vh]">
        <div className="container-page">
          <h1 className="font-display text-3xl md:text-4xl font-semibold mb-2">
            All <span className="gradient-text">Projects</span>
          </h1>
          <p className="text-slate-400 mb-10">{items.length} public project{items.length === 1 ? "" : "s"}.</p>

          {items.length === 0 ? (
            <p className="text-slate-500">No public projects yet — check back soon.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => {
                const screenshot = mediaByRole(item, "screenshot");
                const data = item.data as any;
                return (
                  <Link
                    key={item.id}
                    href={`/projects/${slugify(item.title)}`}
                    className="glass card-hover overflow-hidden group"
                  >
                    {screenshot?.storageUrl && (
                      <div className="relative h-40 w-full">
                        <Image
                          src={screenshot.storageUrl}
                          alt={item.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="font-medium text-slate-100">{item.title}</h3>
                      {data?.summary && <p className="text-sm text-slate-400 mt-1.5 line-clamp-2">{data.summary}</p>}
                      {Array.isArray(data?.techStack) && data.techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {data.techStack.slice(0, 4).map((t: string) => (
                            <span key={t} className="badge-draft badge !text-[10px]">{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer fullName={profile?.fullName ?? ""} email={profile?.email} socialLinks={profile?.socialLinks ?? []} />
    </>
  );
}
