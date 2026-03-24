"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { readApiError } from "../../lib/api";
import { API_URL } from "../../lib/config";
import { clearAccessToken, getAccessToken } from "../../lib/auth-storage";

type AuditRow = {
  id: string;
  action: string;
  resource: string;
  resourceId: string | null;
  metadata: unknown;
  createdAt: string;
  actor: { email: string } | null;
};

const take = 50;

export default function AdminAuditPage() {
  const router = useRouter();
  const [items, setItems] = useState<AuditRow[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [actionDraft, setActionDraft] = useState("");
  const [resourceDraft, setResourceDraft] = useState("");
  const [applied, setApplied] = useState({ action: "", resource: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    const params = new URLSearchParams();
    params.set("take", String(take));
    params.set("skip", String(skip));
    if (applied.action) params.set("action", applied.action);
    if (applied.resource) params.set("resource", applied.resource);
    const res = await fetch(`${API_URL}/admin/audit-logs?${params}`, {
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
    const json = (await res.json()) as { items: AuditRow[]; total: number };
    setItems(json.items);
    setTotal(json.total);
  }, [router, skip, applied]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    load()
      .catch(() => {
        if (!cancelled) setError("Failed to load audit logs");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [load]);

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    setApplied({ action: actionDraft.trim(), resource: resourceDraft.trim() });
    setSkip(0);
  }

  return (
    <main className="p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Audit log</h1>
          <p className="text-sm text-neutral-600">Total: {total}</p>
        </div>
        <Link href="/" className="text-sm text-neutral-600 underline">
          Dashboard
        </Link>
      </div>

      <form onSubmit={applyFilters} className="mb-6 flex flex-wrap items-end gap-3 rounded-lg border border-neutral-200 bg-white p-4">
        <label className="text-sm">
          <span className="text-neutral-600">Action contains</span>
          <input
            className="mt-1 block rounded border border-neutral-300 px-2 py-1.5 font-mono text-sm"
            value={actionDraft}
            onChange={(e) => setActionDraft(e.target.value)}
            placeholder="integration"
          />
        </label>
        <label className="text-sm">
          <span className="text-neutral-600">Resource equals</span>
          <input
            className="mt-1 block rounded border border-neutral-300 px-2 py-1.5 font-mono text-sm"
            value={resourceDraft}
            onChange={(e) => setResourceDraft(e.target.value)}
            placeholder="IntegrationSecret"
          />
        </label>
        <button type="submit" className="rounded bg-neutral-900 px-3 py-1.5 text-sm text-white">
          Apply
        </button>
      </form>

      {loading && <p className="text-sm text-neutral-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50">
            <tr>
              <th className="px-3 py-2 font-medium">Time</th>
              <th className="px-3 py-2 font-medium">Actor</th>
              <th className="px-3 py-2 font-medium">Action</th>
              <th className="px-3 py-2 font-medium">Resource</th>
              <th className="px-3 py-2 font-medium">Resource id</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.id} className="border-b border-neutral-100">
                <td className="whitespace-nowrap px-3 py-2 text-neutral-700">
                  {new Date(row.createdAt).toLocaleString()}
                </td>
                <td className="px-3 py-2">{row.actor?.email ?? "—"}</td>
                <td className="px-3 py-2 font-mono text-xs">{row.action}</td>
                <td className="px-3 py-2 font-mono text-xs">{row.resource}</td>
                <td className="px-3 py-2 font-mono text-xs">{row.resourceId?.slice(0, 12) ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          disabled={skip === 0}
          className="rounded border border-neutral-300 px-3 py-1 text-sm disabled:opacity-40"
          onClick={() => setSkip((s) => Math.max(0, s - take))}
        >
          Previous
        </button>
        <button
          type="button"
          disabled={skip + take >= total}
          className="rounded border border-neutral-300 px-3 py-1 text-sm disabled:opacity-40"
          onClick={() => setSkip((s) => s + take)}
        >
          Next
        </button>
      </div>
    </main>
  );
}
