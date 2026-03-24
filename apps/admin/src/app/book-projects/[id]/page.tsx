"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { readApiError } from "../../../lib/api";
import { API_URL } from "../../../lib/config";
import { clearAccessToken, getAccessToken } from "../../../lib/auth-storage";

type Detail = {
  id: string;
  updatedAt: string;
  storyTemplate: { title: string; slug: string };
  childProfile: { displayName: string } | null;
  order: {
    id: string;
    status: string;
    totalCents: number;
    currency: string;
    customerProfile: { user: { email: string } };
  };
  renderJobs: { id: string; stage: string; status: string; createdAt: string }[];
  bookPreviews: { id: string; createdAt: string }[];
};

export default function AdminBookProjectDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const router = useRouter();
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const token = getAccessToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await fetch(`${API_URL}/admin/book-projects/${encodeURIComponent(id)}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      if (res.status === 401) {
        clearAccessToken();
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        if (!cancelled) setError(await readApiError(res));
        return;
      }
      const json = (await res.json()) as Detail;
      if (!cancelled) setData(json);
    })().catch(() => {
      if (!cancelled) setError("Failed to load project");
    });
    return () => {
      cancelled = true;
    };
  }, [id, router]);

  if (error) {
    return (
      <main className="p-8">
        <p className="text-sm text-red-600">{error}</p>
        <Link href="/book-projects" className="mt-4 inline-block text-sm underline">
          Back to list
        </Link>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="p-8">
        <p className="text-sm text-neutral-500">Loading…</p>
      </main>
    );
  }

  return (
    <main className="p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Book project</h1>
          <p className="mt-1 font-mono text-xs text-neutral-600">{data.id}</p>
        </div>
        <Link href="/book-projects" className="text-sm text-neutral-600 underline">
          All projects
        </Link>
      </div>

      <div className="grid max-w-3xl gap-4">
        <section className="rounded-lg border border-neutral-200 bg-white p-4">
          <h2 className="text-sm font-medium text-neutral-800">Order</h2>
          <dl className="mt-2 grid gap-1 text-sm text-neutral-700">
            <div>
              <dt className="inline text-neutral-500">Status:</dt> {data.order.status}
            </div>
            <div>
              <dt className="inline text-neutral-500">Total:</dt>{" "}
              {(data.order.totalCents / 100).toFixed(2)} {data.order.currency}
            </div>
            <div>
              <dt className="inline text-neutral-500">Customer:</dt> {data.order.customerProfile.user.email}
            </div>
          </dl>
        </section>

        <section className="rounded-lg border border-neutral-200 bg-white p-4">
          <h2 className="text-sm font-medium text-neutral-800">Story</h2>
          <p className="mt-2 text-sm">
            {data.storyTemplate.title}{" "}
            <span className="text-neutral-500">({data.storyTemplate.slug})</span>
          </p>
        </section>

        <section className="rounded-lg border border-neutral-200 bg-white p-4">
          <h2 className="text-sm font-medium text-neutral-800">Child</h2>
          <p className="mt-2 text-sm">{data.childProfile?.displayName ?? "—"}</p>
        </section>

        <section className="rounded-lg border border-neutral-200 bg-white p-4">
          <h2 className="text-sm font-medium text-neutral-800">Pipeline</h2>
          <p className="mt-2 text-sm text-neutral-600">
            Render jobs: {data.renderJobs?.length ?? 0} · Book previews: {data.bookPreviews?.length ?? 0}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Updated {new Date(data.updatedAt).toLocaleString()}</p>
        </section>
      </div>
    </main>
  );
}
