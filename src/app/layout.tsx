import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import "@fontsource/rubik/400.css";
import "@fontsource/rubik/500.css";
import "@fontsource/rubik/600.css";
import "@fontsource/rubik/700.css";
import "./globals.css";
import { Toast } from "@/components/Toast";
import { OfflineBanner } from "@/components/OfflineBanner";
import { NavProgress } from "@/components/NavProgress";

export const metadata: Metadata = {
  title: { default: "EspHub", template: "%s · EspHub" },
  description: "Find teammates, build your squad and register for esports events in Pakistan.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0a0a0a" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = (await cookies()).get("theme")?.value === "light" ? "light" : "dark";
  return (
    <html lang="en" className={theme === "dark" ? "dark" : ""}>
      <body className="min-h-dvh">
        <OfflineBanner />
        {children}
        <Suspense>
          <NavProgress />
          <Toast />
        </Suspense>
      </body>
    </html>
  );
}
