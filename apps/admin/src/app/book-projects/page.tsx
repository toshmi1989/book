"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { readApiError } from "../../lib/api";
import { API_URL } from "../../lib/config";
import { clearAccessToken, getAccessToken } from "../../lib/auth-storage";

type BookProjectRow = {
  id: string;
  updatedAt: string;
  storyTemplate: { id: string; slug: string; title: string };
  childProfile: { id: string; displayName: string } | null;
  order: {
    id: string;
    status: string;
    totalCents: number;
    currency: string;
    customerProfile: { user: { email: string } };
  };
};

export default function AdminBookProjectsPage() {
  const router = useRouter();
  const [items, setItems] = useState<BookProjectRow[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    const params = new URLSearchParams();
    params.set("take", "50");
    params.set("skip", "0");
    if (appliedSearch.trim()) params.set("search", appliedSearch.trim());
    const res = await fetch(`${API_URL}/admin/book-projects?${params}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });
    if (res.status === 401) {
      clearAccessToken();
      router.replace("/login");
      return;
    }
    if (!res.ok) {
      setError(await readApiError(res));
      return;
    }
    const json = (await res.json()) as { items: BookProjectRow[]; total: number };
    setItems(json.items);
    setTotal(json.total);
  }, [router, appliedSearch]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    load()
      .catch(() => {
        if (!cancelled) setError("Failed to load book projects");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [load]);

  function applySearch(e: React.FormEvent) {
    e.preventDefault();
    setAppliedSearch(search.trim());
  }

  return (
    <main className="p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Book projects</h1>
          <p className="text-sm text-neutral-600">Total: {total}</p>
        </div>
        <Link href="/" className="text-sm text-neutral-600 underline">
          Dashboard
        </Link>
      </div>

      <form onSubmit={applySearch} className="mb-6 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="text-neutral-600">Search (id, email, story title)</span>
          <input
            className="mt-1 block min-w-[240px] rounded border border-neutral-300 px-2 py-1.5 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="customer@…"
          />
        </label>
        <button type="submit" className="rounded bg-neutral-900 px-3 py-1.5 text-sm text-white">
          Search
        </button>
      </form>

      {loading && <p className="text-sm text-neutral-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50">
            <tr>
              <th className="px-3 py-2 font-medium">Project</th>
              <th className="px-3 py-2 font-medium">Story</th>
              <th className="px-3 py-2 font-medium">Child</th>
              <th className="px-3 py-2 font-medium">Customer</th>
              <th className="px-3 py-2 font-medium">Order</th>
              <th className="px-3 py-2 font-medium">Updated</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.id} className="border-b border-neutral-100">
                <td className="px-3 py-2">
                  <Link href={`/book-projects/${row.id}`} className="font-mono text-xs text-neutral-900 underline">
                    {row.id.slice(0, 10)}…
                  </Link>
                </td>
                <td className="px-3 py-2">{row.storyTemplate.title}</td>
                <td className="px-3 py-2">{row.childProfile?.displayName ?? "—"}</td>
                <td className="px-3 py-2">{row.order.customerProfile.user.email}</td>
                <td className="px-3 py-2">
                  {row.order.status}{" "}
                  <span className="text-neutral-500">
                    ({(row.order.totalCents / 100).toFixed(2)} {row.order.currency})
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-neutral-600">
                  {new Date(row.updatedAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
