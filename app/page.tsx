import Link from "next/link";
import Image from "next/image";
import AnimatedHero from "@/components/AnimatedHero";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Timeline from "@/components/Timeline";
import { getProfile, getPublicItems, mediaByRole, slugify } from "@/lib/data";

export const revalidate = 0;

export default async function HomePage() {
  const profile = await getProfile();

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-6">
        <div>
          <h1 className="text-2xl font-display font-semibold">Portfolio not set up yet</h1>
          <p className="text-slate-400 mt-2">
            Log in to <Link href="/login" className="text-accent-cyan underline">/dashboard</Link> and fill in your profile to get started.
          </p>
        </div>
      </div>
    );
  }

  const [education, experience, projects, learning, skills, certifications, achievements] = await Promise.all([
    getPublicItems("education"),
    getPublicItems("experience"),
    getPublicItems("project"),
    getPublicItems("learning"),
    getPublicItems("skill"),
    getPublicItems("certification"),
    getPublicItems("achievement"),
  ]);

  const timelineEntries = [
    ...education.items.map((i) => ({
      id: i.id,
      title: i.title,
      subtitle: (i.data as any)?.institution ?? null,
      date: (i.data as any)?.startDate ?? null,
      kind: "education" as const,
    })),
    ...experience.items.map((i) => ({
      id: i.id,
      title: i.title,
      subtitle: (i.data as any)?.organization ?? null,
      date: (i.data as any)?.startDate ?? null,
      kind: "experience" as const,
    })),
    ...achievements.items.map((i) => ({
      id: i.id,
      title: i.title,
      subtitle: null,
      date: (i.data as any)?.date ?? null,
      kind: "achievement" as const,
    })),
  ];

  const skillsByCategory = skills.items.reduce<Record<string, typeof skills.items>>((acc, item) => {
    const cat = (item.data as any)?.category || "General";
    acc[cat] = acc[cat] ? [...acc[cat], item] : [item];
    return acc;
  }, {});

  return (
    <>
      <Nav fullName={profile.fullName} />

      <main className="bg-grid-glow">
        {/* HERO */}
        <section className="section-pad pb-8 flex flex-col items-center">
          {profile.profilePhoto?.storageUrl && (
            <div className="relative h-32 w-32 md:h-40 md:w-40 rounded-full overflow-hidden border-2 border-accent-blue/40 shadow-glow mb-6">
              <Image
                src={profile.profilePhoto.storageUrl}
                alt={profile.fullName}
                fill
                className="object-cover"
                priority
              />
            </div>
          )}
          <AnimatedHero
            fullName={profile.fullName}
            tagline={profile.tagline}
            titles={profile.animatedTitles}
            heroCtaText={profile.heroCtaText}
            heroCtaLink={profile.heroCtaLink}
          />
        </section>

        {/* ABOUT */}
        {(profile.aboutLong || profile.aboutShort) && (
          <section id="about" className="section-pad pt-0">
            <div className="container-page glass p-8 md:p-12">
              <h2 className="font-display text-2xl md:text-3xl font-semibold mb-4">
                About <span className="gradient-text">me</span>
              </h2>
              <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                {profile.aboutLong ?? profile.aboutShort}
              </p>
              <div className="flex flex-wrap gap-3 mt-6 text-sm text-slate-400">
                {profile.location && <span className="badge-draft badge">{profile.location}</span>}
                {profile.currentFocus && <span className="badge-draft badge">Focus: {profile.currentFocus}</span>}
                {profile.availability && <span className="badge-public badge">{profile.availability}</span>}
              </div>
            </div>
          </section>
        )}

        {/* SKILLS */}
        {skills.items.length > 0 && (
          <section className="section-pad">
            <div className="container-page">
              <h2 className="font-display text-2xl md:text-3xl font-semibold mb-8">
                Skills &amp; <span className="gradient-text">Tools</span>
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(skillsByCategory).map(([category, items]) => (
                  <div key={category} className="glass p-6">
                    <h3 className="font-medium text-slate-200 mb-3">{category}</h3>
                    <div className="flex flex-wrap gap-2">
                      {items.map((item) => (
                        <span key={item.id} className="badge-draft badge">
                          {item.title}
                          {(item.data as any)?.proficiency ? ` · ${(item.data as any).proficiency}` : ""}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FEATURED PROJECTS */}
        {projects.items.length > 0 && (
          <section id="projects" className="section-pad">
            <div className="container-page">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display text-2xl md:text-3xl font-semibold">
                  Featured <span className="gradient-text">Projects</span>
                </h2>
                <Link href="/projects" className="text-sm text-accent-cyan hover:underline">
                  View all →
                </Link>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.items.slice(0, 6).map((item) => {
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
                        {data?.summary && (
                          <p className="text-sm text-slate-400 mt-1.5 line-clamp-2">{data.summary}</p>
                        )}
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
            </div>
          </section>
        )}

        {/* LEARNING JOURNEY */}
        {learning.items.length > 0 && (
          <section className="section-pad">
            <div className="container-page">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display text-2xl md:text-3xl font-semibold">
                  Learning <span className="gradient-text">Journey</span>
                </h2>
                <Link href="/learning" className="text-sm text-accent-cyan hover:underline">
                  View all →
                </Link>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {learning.items.slice(0, 4).map((item) => (
                  <div key={item.id} className="glass p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-slate-100">{item.title}</h3>
                      {(item.data as any)?.status && (
                        <span className="badge-public badge">{(item.data as any).status}</span>
                      )}
                    </div>
                    {(item.data as any)?.notes && (
                      <p className="text-sm text-slate-400 mt-2 line-clamp-3">{(item.data as any).notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CERTIFICATIONS */}
        {certifications.items.length > 0 && (
          <section className="section-pad">
            <div className="container-page">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display text-2xl md:text-3xl font-semibold">
                  Certifications
                </h2>
                <Link href="/certificates" className="text-sm text-accent-cyan hover:underline">
                  View all →
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {certifications.items.slice(0, 6).map((item) => {
                  const image = mediaByRole(item, "image");
                  const data = item.data as any;
                  return (
                    <div key={item.id} className="glass overflow-hidden">
                      {image?.storageUrl && (
                        <div className="relative h-36 w-full bg-base-soft">
                          <Image src={image.storageUrl} alt={item.title} fill className="object-cover" />
                        </div>
                      )}
                      <div className="p-5">
                        <h3 className="font-medium text-slate-100">{item.title}</h3>
                        {data?.issuer && <p className="text-sm text-slate-400">{data.issuer}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* EXPERIENCE */}
        {experience.items.length > 0 && (
          <section className="section-pad">
            <div className="container-page">
              <h2 className="font-display text-2xl md:text-3xl font-semibold mb-8">Experience</h2>
              <div className="space-y-4">
                {experience.items.map((item) => {
                  const data = item.data as any;
                  return (
                    <div key={item.id} className="glass p-6 flex flex-col md:flex-row md:items-start md:justify-between gap-2">
                      <div>
                        <h3 className="font-medium text-slate-100">{item.title}</h3>
                        {data?.organization && <p className="text-sm text-accent-cyan">{data.organization}</p>}
                        {data?.description && <p className="text-sm text-slate-400 mt-2">{data.description}</p>}
                      </div>
                      {(data?.startDate || data?.endDate) && (
                        <span className="text-xs text-slate-500 whitespace-nowrap">
                          {data?.startDate ?? ""} — {data?.endDate ?? "Present"}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* EDUCATION */}
        {education.items.length > 0 && (
          <section className="section-pad">
            <div className="container-page">
              <h2 className="font-display text-2xl md:text-3xl font-semibold mb-8">Education</h2>
              <div className="space-y-4">
                {education.items.map((item) => {
                  const data = item.data as any;
                  return (
                    <div key={item.id} className="glass p-6 flex flex-col md:flex-row md:items-start md:justify-between gap-2">
                      <div>
                        <h3 className="font-medium text-slate-100">{item.title}</h3>
                        {data?.institution && <p className="text-sm text-accent-cyan">{data.institution}</p>}
                        {data?.description && <p className="text-sm text-slate-400 mt-2">{data.description}</p>}
                      </div>
                      {(data?.startDate || data?.endDate) && (
                        <span className="text-xs text-slate-500 whitespace-nowrap">
                          {data?.startDate ?? ""} — {data?.endDate ?? "Present"}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* TIMELINE */}
        {timelineEntries.length > 0 && (
          <section className="section-pad">
            <div className="container-page max-w-3xl">
              <h2 className="font-display text-2xl md:text-3xl font-semibold mb-8">Timeline</h2>
              <Timeline entries={timelineEntries} />
            </div>
          </section>
        )}
      </main>

      <Footer fullName={profile.fullName} email={profile.email} socialLinks={profile.socialLinks} />
    </>
  );
}
