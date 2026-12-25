import type { Metadata, Viewport } from "next";
import { Sofia_Sans } from "next/font/google";
import { siteUrl } from "@/lib/server/site";
import "./globals.css";

// Lettering in the DIN tradition of technical drawings, with real tabular figures.
const sofiaSans = Sofia_Sans({
  variable: "--font-sofia-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Overspec: is your LLM overspecced for the job?",
  description:
    "Describe your LLM workload and see what it costs, which cheaper setup would do the same job, and how much you would save. Free, no login, no email needed.",
  openGraph: { type: "website", siteName: "Overspec" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e3ebdd" },
    { media: "(prefers-color-scheme: dark)", color: "#10201c" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sofiaSans.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
