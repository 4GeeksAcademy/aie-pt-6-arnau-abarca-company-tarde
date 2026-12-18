"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const active = pathname === "/incidents/analyze";

  return (
    <div className="min-h-screen bg-nexova-surface">
      <header className="border-b border-nexova-border bg-white">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="min-h-11 inline-flex items-center text-base font-bold text-nexova-primary"
          >
            Nexova Backoffice
          </Link>
          <nav aria-label="Navegacion principal">
            <Link
              href="/incidents/analyze"
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold transition-colors ${active ? "bg-nexova-surface text-nexova-accent" : "text-nexova-primary hover:bg-nexova-surface hover:text-nexova-accent"}`}
            >
              Analisis de incidencias
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {children}
      </main>
    </div>
  );
}
