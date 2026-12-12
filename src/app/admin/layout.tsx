import type { Metadata } from "next";

// Admin-Bereich nie in Suchmaschinen. Zugriffsschutz folgt mit Auth in Phase 5/7.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
