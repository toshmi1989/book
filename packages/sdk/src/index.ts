import type { Id } from "@storyhero/types";

export interface StoryheroClientConfig {
  baseUrl: string;
  getAccessToken?: () => string | undefined;
}

/**
 * Typed API client shell — implement methods in Phase 3+.
 */
export class StoryheroClient {
  constructor(private readonly config: StoryheroClientConfig) {}

  async health(): Promise<{ ok: boolean }> {
    const res = await fetch(`${this.config.baseUrl}/health`, {
      headers: this.headers(),
    });
    if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
    return res.json() as Promise<{ ok: boolean }>;
  }

  async listStories(params?: { skip?: number; take?: number }): Promise<unknown> {
    const q = new URLSearchParams();
    if (params?.skip != null) q.set("skip", String(params.skip));
    if (params?.take != null) q.set("take", String(params.take));
    const res = await fetch(`${this.config.baseUrl}/stories?${q}`, { headers: this.headers() });
    if (!res.ok) throw new Error(`listStories failed: ${res.status}`);
    return res.json();
  }

  async getStoryBySlug(slug: string): Promise<unknown> {
    const res = await fetch(`${this.config.baseUrl}/stories/${encodeURIComponent(slug)}`, {
      headers: this.headers(),
    });
    if (!res.ok) throw new Error(`getStoryBySlug failed: ${res.status}`);
    return res.json();
  }

  async getOrder(_id: Id): Promise<unknown> {
    const res = await fetch(`${this.config.baseUrl}/orders/${encodeURIComponent(_id)}`, {
      headers: this.headers(),
    });
    if (!res.ok) throw new Error(`getOrder failed: ${res.status}`);
    return res.json();
  }

  private headers(): HeadersInit {
    const token = this.config.getAccessToken?.();
    const h: Record<string, string> = { Accept: "application/json" };
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  }
}
