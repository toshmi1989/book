"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { readApiError } from "../../lib/api";
import { API_URL } from "../../lib/config";
import { getAccessToken } from "../../lib/auth-storage";

type StoryRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  ageMin: number | null;
  ageMax: number | null;
  basePriceCents: number;
  currency: string;
  theme: { slug: string; name: string } | null;
  pageCount: number;
};

export default function AdminStoriesPage() {
  const router = useRouter();
  const [items, setItems] = useState<StoryRow[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await fetch(`${API_URL}/stories?take=100&skip=0`, {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) {
        if (!cancelled) setError(await readApiError(res));
        return;
      }
      const json = (await res.json()) as { items: StoryRow[]; total: number };
      if (!cancelled) {
        setItems(json.items);
        setTotal(json.total);
      }
    })().catch(() => {
      if (!cancelled) setError("Failed to load stories");
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Story templates</h1>
          <p className="text-sm text-neutral-600">
            Published catalog (public API). Total: {total}
          </p>
        </div>
        <Link href="/" className="text-sm text-neutral-600 underline">
          Dashboard
        </Link>
      </div>

      {loading && <p className="text-sm text-neutral-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50">
            <tr>
              <th className="px-3 py-2 font-medium">Title</th>
              <th className="px-3 py-2 font-medium">Slug</th>
              <th className="px-3 py-2 font-medium">Age</th>
              <th className="px-3 py-2 font-medium">Pages</th>
              <th className="px-3 py-2 font-medium">Price</th>
              <th className="px-3 py-2 font-medium">Theme</th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id} className="border-b border-neutral-100">
                <td className="px-3 py-2 font-medium">{s.title}</td>
                <td className="px-3 py-2 font-mono text-xs text-neutral-600">{s.slug}</td>
                <td className="px-3 py-2 text-neutral-700">
                  {s.ageMin ?? "—"}–{s.ageMax ?? "—"}
                </td>
                <td className="px-3 py-2">{s.pageCount}</td>
                <td className="px-3 py-2">
                  {(s.basePriceCents / 100).toFixed(2)} {s.currency}
                </td>
                <td className="px-3 py-2 text-neutral-600">{s.theme?.name ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
