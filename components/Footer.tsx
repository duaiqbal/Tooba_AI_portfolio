type SocialLink = { id: string; platform: string; url: string };

export default function Footer({
  fullName,
  email,
  socialLinks,
}: {
  fullName: string;
  email?: string | null;
  socialLinks: SocialLink[];
}) {
  return (
    <footer id="contact" className="border-t border-base-border section-pad">
      <div className="container-page flex flex-col items-center text-center gap-6">
        <h2 className="font-display text-2xl md:text-3xl font-semibold">
          Let&apos;s build something <span className="gradient-text">intelligent</span> together.
        </h2>
        {email && (
          <a href={`mailto:${email}`} className="btn-primary">
            {email}
          </a>
        )}
        {socialLinks.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            {socialLinks.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary !py-2 !px-4 text-xs"
              >
                {s.platform}
              </a>
            ))}
          </div>
        )}
        <p className="text-xs text-slate-500 mt-8">
          © {new Date().getFullYear()} {fullName}. Built with Next.js.
        </p>
      </div>
    </footer>
  );
}
