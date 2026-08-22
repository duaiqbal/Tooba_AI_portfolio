"use client";

import Link from "next/link";
import { useState } from "react";

const LINKS = [
  { href: "/#about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/learning", label: "Learning" },
  { href: "/certificates", label: "Certificates" },
  { href: "/#contact", label: "Contact" },
];

export default function Nav({ fullName }: { fullName: string }) {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-base-border/80 bg-base/80 backdrop-blur-xl">
      <div className="container-page flex items-center justify-between px-6 md:px-10 lg:px-16 py-4">
        <Link href="/" className="font-display font-semibold tracking-tight text-lg">
          {fullName.split(" ")[0]}<span className="gradient-text">.</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-slate-300">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-white transition-colors">
              {l.label}
            </Link>
          ))}
        </div>

        <button
          className="md:hidden text-slate-300"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-base-border px-6 py-4 flex flex-col gap-4 text-sm text-slate-300">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="hover:text-white">
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
