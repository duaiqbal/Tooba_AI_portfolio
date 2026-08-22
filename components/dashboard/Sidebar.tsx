"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { DASHBOARD_NAV } from "@/lib/routes";

export default function Sidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const NavLinks = (
    <nav className="flex flex-col gap-1">
      {DASHBOARD_NAV.map((item) => {
        const active = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={
              "rounded-lg px-3.5 py-2.5 text-sm transition-colors " +
              (active
                ? "bg-accent-gradient text-base font-medium"
                : "text-slate-300 hover:bg-white/5 hover:text-white")
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between px-5 py-4 border-b border-base-border">
        <span className="font-display font-semibold">Dashboard</span>
        <button onClick={() => setOpen((v) => !v)} className="text-slate-300" aria-label="Toggle menu">
          {open ? "✕" : "☰"}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-b border-base-border p-4">
          {NavLinks}
          <button onClick={() => signOut({ callbackUrl: "/" })} className="btn-ghost w-full mt-3 justify-start">
            Sign out
          </button>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 shrink-0 border-r border-base-border p-5 sticky top-0 h-screen overflow-y-auto">
        <Link href="/dashboard" className="font-display font-semibold text-lg mb-8 px-1">
          Portfolio<span className="gradient-text">CMS</span>
        </Link>
        {NavLinks}
        <div className="mt-auto pt-6 border-t border-base-border">
          <p className="text-xs text-slate-500 px-1 truncate">{userEmail}</p>
          <button onClick={() => signOut({ callbackUrl: "/" })} className="btn-ghost w-full mt-2 justify-start !px-3">
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
