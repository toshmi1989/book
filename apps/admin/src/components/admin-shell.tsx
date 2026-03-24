"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { clearAccessToken } from "../lib/auth-storage";

const nav = [
  { href: "/", label: "Dashboard" },
  { href: "/orders", label: "Orders" },
  { href: "/book-projects", label: "Book projects" },
  { href: "/stories", label: "Story templates" },
  { href: "/integrations", label: "Integrations" },
  { href: "/audit", label: "Audit log" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();

  function signOut() {
    clearAccessToken();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 flex-col border-r border-neutral-200 bg-white">
        <div className="border-b border-neutral-100 px-4 py-4">
          <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-900">
            Storyhero
          </Link>
          <div className="text-xs text-neutral-500">Admin</div>
          <div className="mt-2 flex flex-col gap-1 text-xs">
            <Link href="/login" className="text-neutral-600 hover:underline">
              Sign in
            </Link>
            <button type="button" onClick={signOut} className="text-left text-neutral-600 hover:underline">
              Sign out
            </button>
          </div>
        </div>
        <nav className="flex flex-col gap-1 p-2 text-sm">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-neutral-700 hover:bg-neutral-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-h-screen flex-1">{children}</div>
    </div>
  );
}
