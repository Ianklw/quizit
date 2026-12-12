import type { Metadata, Viewport } from "next";
import { Geist, Unbounded } from "next/font/google";
import { MobileTabBar } from "@/components/layout/main-nav";
import { getFooterYear } from "@/components/layout/footer-year";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { t } from "@/i18n/translate";
import "./globals.css";

const body = Geist({ variable: "--font-body", subsets: ["latin"] });
const heading = Unbounded({ variable: "--font-heading", subsets: ["latin"], weight: ["600", "700", "900"] });

export const metadata: Metadata = {
  title: { default: t("meta.title"), template: "%s · Quizit!" },
  description: t("meta.description"),
};

export const viewport: Viewport = {
  themeColor: "#04050f",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const year = await getFooterYear();
  return (
    <html lang="de-CH" className={`${body.variable} ${heading.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-neon-cyan focus:px-4 focus:py-2 focus:text-night-950"
        >
          {t("nav.skipToContent")}
        </a>
        <SiteHeader />
        <main id="inhalt" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-8 md:pt-10">
          {children}
        </main>
        <SiteFooter year={year} />
        <MobileTabBar />
      </body>
    </html>
  );
}
