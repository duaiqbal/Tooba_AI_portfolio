import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { getProfile, getPublicItemBySlug, mediaByRole } from "@/lib/data";

export const revalidate = 0;

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass p-6 md:p-8">
      <h2 className="font-display text-lg font-semibold mb-3 text-slate-100">{title}</h2>
      <div className="text-slate-300 leading-relaxed whitespace-pre-line text-sm">{children}</div>
    </div>
  );
}

export default async function ProjectDetailPage({ params }: { params: { slug: string } }) {
  const profile = await getProfile();
  const { item } = await getPublicItemBySlug("project", params.slug);

  if (!item) notFound();

  const data = item.data as any;
  const screenshot = mediaByRole(item, "screenshot");
  const architectureDiagram = mediaByRole(item, "architectureDiagram");

  const textBlocks: { key: string; label: string }[] = [
    { key: "problem", label: "Problem" },
    { key: "solution", label: "Solution" },
    { key: "aiMlDetails", label: "AI / ML Details" },
    { key: "architecture", label: "Architecture" },
    { key: "readme", label: "README" },
    { key: "proposal", label: "Proposal" },
    { key: "requirements", label: "Requirements" },
    { key: "results", label: "Results" },
    { key: "whatILearned", label: "What I Learned" },
    { key: "futureImprovements", label: "Future Improvements" },
    { key: "resourcesNotes", label: "Resources" },
  ];

  const links: { key: string; label: string }[] = [
    { key: "githubUrl", label: "GitHub" },
    { key: "liveDemoUrl", label: "Live Demo" },
    { key: "documentationUrl", label: "Documentation" },
    { key: "demoVideoUrl", label: "Demo Video" },
  ];

  return (
    <>
      <Nav fullName={profile?.fullName ?? "Portfolio"} />
      <main className="section-pad bg-grid-glow">
        <div className="container-page max-w-4xl">
          <Link href="/projects" className="text-sm text-accent-cyan hover:underline">← All projects</Link>

          <h1 className="font-display text-3xl md:text-4xl font-semibold mt-4">{item.title}</h1>
          {data?.summary && <p className="text-slate-400 mt-3 text-lg">{data.summary}</p>}

          {Array.isArray(data?.techStack) && data.techStack.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-5">
              {data.techStack.map((t: string) => (
                <span key={t} className="badge-draft badge">{t}</span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-3 mt-6">
            {links
              .filter((l) => data?.[l.key])
              .map((l) => (
                <a key={l.key} href={data[l.key]} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  {l.label} ↗
                </a>
              ))}
          </div>

          {screenshot?.storageUrl && (
            <div className="relative w-full h-64 md:h-96 rounded-2xl overflow-hidden mt-8 border border-base-border">
              <Image src={screenshot.storageUrl} alt={item.title} fill className="object-cover" priority />
            </div>
          )}

          {Array.isArray(data?.features) && data.features.length > 0 && (
            <div className="glass p-6 md:p-8 mt-8">
              <h2 className="font-display text-lg font-semibold mb-3 text-slate-100">Key Features</h2>
              <ul className="list-disc list-inside text-sm text-slate-300 space-y-1.5">
                {data.features.map((f: string) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid gap-6 mt-8">
            {textBlocks
              .filter((b) => data?.[b.key])
              .map((b) => (
                <Block key={b.key} title={b.label}>
                  {data[b.key]}
                </Block>
              ))}
          </div>

          {architectureDiagram?.storageUrl && (
            <div className="glass p-6 md:p-8 mt-8">
              <h2 className="font-display text-lg font-semibold mb-3 text-slate-100">Architecture Diagram</h2>
              <div className="relative w-full h-72 rounded-xl overflow-hidden border border-base-border">
                <Image src={architectureDiagram.storageUrl} alt="Architecture diagram" fill className="object-contain bg-base-soft" />
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer fullName={profile?.fullName ?? ""} email={profile?.email} socialLinks={profile?.socialLinks ?? []} />
    </>
  );
}
