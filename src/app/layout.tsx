import type { Metadata, Viewport } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import SyncAgent from "@/components/SyncAgent";

export const metadata: Metadata = {
  title: "Amy's App",
  description: "Guided beginner strength workouts for the gym.",
  appleWebApp: { capable: true, title: "Amy's App", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f6f5f0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SyncAgent />
        <main>{children}</main>
        <Nav />
      </body>
    </html>
  );
}
