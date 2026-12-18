import type { Metadata } from "next";
import type { ReactNode } from "react";
import AppShell from "@/components/layout/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Backoffice Nexova",
  description: "Herramienta interna de Nexova",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-nexova-surface text-nexova-text-primary">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
