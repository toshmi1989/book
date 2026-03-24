import type { Metadata } from "next";
import { AdminShell } from "../components/admin-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Storyhero Admin",
  description: "Operations and content for Storyhero.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-50 text-neutral-900 antialiased">
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
