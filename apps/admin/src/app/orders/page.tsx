"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { API_URL } from "../../lib/config";
import { clearAccessToken, getAccessToken } from "../../lib/auth-storage";

type OrderRow = {
  id: string;
  status: string;
  currency: string;
  totalCents: number;
  createdAt: string;
  customerEmail: string;
  childName: string | null;
};

export default function AdminOrdersPage() {
  const router = useRouter();
  const [items, setItems] = useState<OrderRow[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await fetch(`${API_URL}/admin/orders?take=50`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      if (res.status === 401) {
        clearAccessToken();
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        if (!cancelled) setError(`API ${res.status}`);
        return;
      }
      const json = (await res.json()) as { items: OrderRow[]; total: number };
      if (!cancelled) {
        setItems(json.items);
        setTotal(json.total);
      }
    })().catch(() => {
      if (!cancelled) setError("Failed to load orders");
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Orders</h1>
          <p className="text-sm text-neutral-600">Total: {total}</p>
        </div>
        <Link href="/" className="text-sm text-neutral-600 underline">
          Dashboard
        </Link>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50">
            <tr>
              <th className="px-3 py-2 font-medium">Order</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Customer</th>
              <th className="px-3 py-2 font-medium">Child</th>
              <th className="px-3 py-2 font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((o) => (
              <tr key={o.id} className="border-b border-neutral-100">
                <td className="px-3 py-2 font-mono text-xs">{o.id.slice(0, 12)}…</td>
                <td className="px-3 py-2">{o.status}</td>
                <td className="px-3 py-2">{o.customerEmail}</td>
                <td className="px-3 py-2">{o.childName ?? "—"}</td>
                <td className="px-3 py-2">
                  {(o.totalCents / 100).toFixed(2)} {o.currency}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
