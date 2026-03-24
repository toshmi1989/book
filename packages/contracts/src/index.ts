/**
 * Port interfaces for external systems — implementations live in API/worker adapters.
 */

export const RENDER_QUEUE_NAME = "render" as const;

export type RenderJobMessage = {
  renderJobId: string;
};

export interface StorageProvider {
  /** Returns a public or signed URL for reading an object (mock may return fake URL). */
  getReadUrl(bucket: string, key: string): Promise<string>;
}

export interface ImageGenerationProvider {
  /** Mock: returns a placeholder descriptor; real impl calls FLUX/BFL etc. */
  generateHeroPreview(input: {
    sourceAssetId: string;
    bookProjectId: string;
  }): Promise<{ providerRef: string; note?: string }>;
}
