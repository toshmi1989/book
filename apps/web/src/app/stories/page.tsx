const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

type StoryListItem = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  basePriceCents: number;
  currency: string;
  pageCount: number;
};

type StoryListResponse = {
  items: StoryListItem[];
  total: number;
};

async function fetchStories(): Promise<StoryListResponse | null> {
  try {
    const res = await fetch(`${apiBase}/stories`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return res.json() as Promise<StoryListResponse>;
  } catch {
    return null;
  }
}

export default async function StoriesCatalogPage() {
  const data = await fetchStories();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-neutral-900">Story catalog</h1>
      <p className="mt-2 text-neutral-600">Published templates from the API.</p>
      {!data && (
        <p className="mt-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          API unavailable — start the API (`apps/api`) and set <code className="font-mono">NEXT_PUBLIC_API_URL</code>.
        </p>
      )}
      {data && data.items.length === 0 && (
        <p className="mt-8 text-sm text-neutral-500">No published stories yet. Run seed and migrate.</p>
      )}
      {data && data.items.length > 0 && (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {data.items.map((s) => (
            <li
              key={s.id}
              className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm"
            >
              <h2 className="font-medium text-neutral-900">{s.title}</h2>
              {s.description && <p className="mt-1 text-sm text-neutral-600 line-clamp-2">{s.description}</p>}
              <p className="mt-3 text-sm text-neutral-500">
                {s.pageCount} pages · {(s.basePriceCents / 100).toFixed(2)} {s.currency}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
