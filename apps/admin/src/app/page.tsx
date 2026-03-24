"use client";

import { Button } from "@storyhero/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { API_URL } from "../lib/config";
import { clearAccessToken, getAccessToken } from "../lib/auth-storage";

type DashboardData = {
  orders: { today: number; last7d: number; last30d: number };
  revenue: { todayCents: number; last7dCents: number; last30dCents: number };
  ordersByStatus: Record<string, number>;
  pipeline: { renderFailuresLast24h: number };
  queue: { waiting: number; active: number; failed: number; delayed: number };
};

export default function AdminHomePage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await fetch(`${API_URL}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      if (res.status === 401) {
        clearAccessToken();
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        if (!cancelled) setError(`API error ${res.status}`);
        return;
      }
      const json = (await res.json()) as DashboardData;
      if (!cancelled) setData(json);
    })().catch(() => {
      if (!cancelled) setError("Failed to load dashboard");
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  function signOut() {
    clearAccessToken();
    router.replace("/login");
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-neutral-600">Live aggregates from the API.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/orders"
            className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
          >
            Orders
          </Link>
          <Button type="button" onClick={signOut} className="border border-neutral-300 bg-white text-neutral-900">
            Sign out
          </Button>
        </div>
      </header>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!data && !error && <p className="text-sm text-neutral-500">Loading…</p>}
      {data && (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-neutral-500">Orders today</p>
              <p className="mt-2 text-2xl font-semibold">{data.orders.today}</p>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-neutral-500">Revenue today (paid)</p>
              <p className="mt-2 text-2xl font-semibold">
                {(data.revenue.todayCents / 100).toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-neutral-500">Queue waiting</p>
              <p className="mt-2 text-2xl font-semibold">{data.queue.waiting}</p>
            </div>
          </section>
          <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-medium text-neutral-700">Orders by status</h2>
            <ul className="mt-2 grid gap-1 text-sm text-neutral-600 sm:grid-cols-2">
              {Object.entries(data.ordersByStatus).map(([k, v]) => (
                <li key={k}>
                  {k}: <span className="font-medium text-neutral-900">{v}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}
