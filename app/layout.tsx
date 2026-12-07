import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ClubProvider } from "@/components/App";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Swimming Club · Swim classes for kids",
  description: "Swim classes for kids aged 3–16. Pick a season, a time and a group for each child, then pay online.",
};

export const viewport: Viewport = { themeColor: "#0B7A99", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body>
        <ClubProvider>
          <Header />
          <main id="app" className="wrap" tabIndex={-1}>{children}</main>
        </ClubProvider>
      </body>
    </html>
  );
}
