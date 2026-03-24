"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { readApiError } from "../../lib/api";
import { API_URL } from "../../lib/config";
import { clearAccessToken, getAccessToken } from "../../lib/auth-storage";

type MeResponse = {
  id: string;
  email: string;
  kind: string;
  roles: string[];
};

type IntegrationRow = {
  provider: string;
  configured: boolean;
  maskedSecret: string;
  updatedAt: string;
  updatedByEmail: string | null;
};

export default function AdminIntegrationsPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [items, setItems] = useState<IntegrationRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [provider, setProvider] = useState("");
  const [secret, setSecret] = useState("");
  const [saving, setSaving] = useState(false);
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [testOk, setTestOk] = useState<{ provider: string; latencyMs: number } | null>(null);

  const isSuperAdmin = me?.roles?.includes("super_admin") ?? false;

  const load = useCallback(
    async (token: string) => {
      const [meRes, listRes] = await Promise.all([
        fetch(`${API_URL}/me`, {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        }),
        fetch(`${API_URL}/admin/integrations`, {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        }),
      ]);
      if (meRes.status === 401 || listRes.status === 401) {
        clearAccessToken();
        router.replace("/login");
        return;
      }
      if (!meRes.ok) {
        setError(await readApiError(meRes));
        return;
      }
      if (!listRes.ok) {
        setError(await readApiError(listRes));
        return;
      }
      setMe((await meRes.json()) as MeResponse);
      const listJson = (await listRes.json()) as IntegrationRow[];
      setItems(Array.isArray(listJson) ? listJson : []);
    },
    [router],
  );

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    load(token)
      .catch(() => {
        if (!cancelled) setError("Failed to load integrations");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router, load]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const token = getAccessToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setSaving(true);
    setError(null);
    setTestOk(null);
    const res = await fetch(`${API_URL}/admin/integrations`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ provider: provider.trim(), secret }),
    });
    setSaving(false);
    if (res.status === 401) {
      clearAccessToken();
      router.replace("/login");
      return;
    }
    if (res.status === 403) {
      setError("Saving secrets requires the super_admin role.");
      return;
    }
    if (!res.ok) {
      setError(await readApiError(res));
      return;
    }
    setSecret("");
    await load(token);
  }

  async function handleTest(p: string) {
    const token = getAccessToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setTestingProvider(p);
    setError(null);
    setTestOk(null);
    const res = await fetch(`${API_URL}/admin/integrations/${encodeURIComponent(p)}/test`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });
    setTestingProvider(null);
    if (res.status === 401) {
      clearAccessToken();
      router.replace("/login");
      return;
    }
    if (res.status === 403) {
      setError("Testing connections requires the super_admin role.");
      return;
    }
    if (!res.ok) {
      setError(await readApiError(res));
      return;
    }
    const json = (await res.json()) as { provider: string; ok: boolean; latencyMs: number };
    if (json.ok) {
      setTestOk({ provider: json.provider, latencyMs: json.latencyMs });
    }
    await load(token);
  }

  return (
    <main className="p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Integrations</h1>
          <p className="text-sm text-neutral-600">
            Encrypted provider secrets (API stores ciphertext only). Test runs a mock connectivity check.
          </p>
        </div>
        <Link href="/" className="text-sm text-neutral-600 underline">
          Dashboard
        </Link>
      </div>

      {loading && <p className="text-sm text-neutral-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {testOk && (
        <p className="mb-4 text-sm text-green-700">
          Test OK for <span className="font-mono">{testOk.provider}</span> ({testOk.latencyMs} ms)
        </p>
      )}

      {me && !isSuperAdmin && (
        <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          You are signed in as <strong>{me.email}</strong>. Saving secrets and running connection tests require the{" "}
          <strong>super_admin</strong> role. You can still view configured integrations.
        </p>
      )}

      {isSuperAdmin && (
        <form onSubmit={handleSave} className="mb-8 max-w-xl rounded-lg border border-neutral-200 bg-white p-4">
          <h2 className="text-sm font-medium text-neutral-800">Save or update secret</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-neutral-600">Provider id</span>
              <input
                className="mt-1 w-full rounded border border-neutral-300 px-2 py-1.5 font-mono text-sm"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="stripe"
                minLength={2}
                maxLength={64}
                required
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="text-neutral-600">Secret</span>
              <input
                type="password"
                className="mt-1 w-full rounded border border-neutral-300 px-2 py-1.5 font-mono text-sm"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="sk_live_…"
                autoComplete="off"
                required
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="mt-4 rounded bg-neutral-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save encrypted secret"}
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50">
            <tr>
              <th className="px-3 py-2 font-medium">Provider</th>
              <th className="px-3 py-2 font-medium">Secret</th>
              <th className="px-3 py-2 font-medium">Updated</th>
              <th className="px-3 py-2 font-medium">By</th>
              {isSuperAdmin && <th className="px-3 py-2 font-medium">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && !loading && (
              <tr>
                <td colSpan={isSuperAdmin ? 5 : 4} className="px-3 py-6 text-center text-neutral-500">
                  No integrations yet.
                </td>
              </tr>
            )}
            {items.map((row) => (
              <tr key={row.provider} className="border-b border-neutral-100">
                <td className="px-3 py-2 font-mono">{row.provider}</td>
                <td className="px-3 py-2 text-neutral-600">{row.maskedSecret}</td>
                <td className="px-3 py-2 text-neutral-700">
                  {new Date(row.updatedAt).toLocaleString()}
                </td>
                <td className="px-3 py-2">{row.updatedByEmail ?? "—"}</td>
                {isSuperAdmin && (
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      className="text-sm text-neutral-700 underline"
                      disabled={testingProvider === row.provider}
                      onClick={() => handleTest(row.provider)}
                    >
                      {testingProvider === row.provider ? "Testing…" : "Test connection"}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
