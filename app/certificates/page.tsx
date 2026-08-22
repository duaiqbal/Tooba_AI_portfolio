import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { getProfile, getPublicItems, mediaByRole } from "@/lib/data";
import CertificateCard from "@/components/CertificateCard";

export const revalidate = 0;

export default async function CertificatesPage() {
  const profile = await getProfile();
  const { items } = await getPublicItems("certification");

  return (
    <>
      <Nav fullName={profile?.fullName ?? "Portfolio"} />
      <main className="section-pad bg-grid-glow min-h-[60vh]">
        <div className="container-page">
          <h1 className="font-display text-3xl md:text-4xl font-semibold mb-2">Certificates</h1>
          <p className="text-slate-400 mb-10">{items.length} public certificate{items.length === 1 ? "" : "s"}.</p>

          {items.length === 0 ? (
            <p className="text-slate-500">No public certificates yet — check back soon.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => (
                <CertificateCard
                  key={item.id}
                  title={item.title}
                  data={item.data as any}
                  image={mediaByRole(item, "image")}
                  pdf={mediaByRole(item, "pdf")}
                />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer fullName={profile?.fullName ?? ""} email={profile?.email} socialLinks={profile?.socialLinks ?? []} />
    </>
  );
}
