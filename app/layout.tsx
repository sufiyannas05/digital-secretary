import type { Metadata } from "next";
import { ThemeProvider } from "@/lib/theme-provider";
import { AuthSessionProvider } from "@/app/providers";
import SiteHeader from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "SyllabusSync AI",
  description: "Turn a syllabus into calendar events in minutes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans">
        <ThemeProvider>
          <AuthSessionProvider>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </AuthSessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
