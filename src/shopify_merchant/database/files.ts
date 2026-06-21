export interface AssetFile {
  id: string;
  name: string;
  size: string;
  type: string;
  time: string;
  status: string;
}

export const INITIAL_FILES_DATA: AssetFile[] = [
  { id: "F-1", name: "theme_template_bundle.zip", size: "12.4 MB", type: "zip", time: "2026-06-18", status: "active" },
  { id: "F-2", name: "homepage_hero_image.webp", size: "1.2 MB", type: "image/webp", time: "2026-06-19", status: "active" },
  { id: "F-3", name: "privacy_policy_gdpr.pdf", size: "450 KB", type: "pdf", time: "2026-06-20", status: "active" }
];
