// Shared feature-card helpers. Kept out of the client component so server
// components (the standalone feature page) can call them directly.

export interface FeatureItem {
  title?: string;
  slug?: string;
  description?: string;
  image?: string;
}

// Mirrors the slug normalization used by the dashboard section editor
export const slugifyFeature = (value: string) =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

// The slug a feature card is reachable by, falling back to its title
export const getFeatureSlug = (item: FeatureItem) =>
  slugifyFeature(item.slug || item.title || "");
