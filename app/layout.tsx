import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { cookies } from "next/headers";
import { ThemeInitializer } from "@/components/shared/theme-initializer";
import { AuthInitializer } from "@/components/shared/auth-initializer";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "JavaScript Learning Platform",
  description:
    "Interaktiv JavaScript o'rganish platformasi — darslar, viktorinalar va mashqlar",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Read theme preference from cookie on server side to prevent flash of wrong theme
  const cookieStore = await cookies();
  const themeCookie = cookieStore.get("theme-preference")?.value;

  // Determine the theme class: cookie value takes priority, otherwise no class (client handles OS pref)
  const themeClass = themeCookie === "dark" ? "dark" : "";

  return (
    <html lang="uz" className={themeClass} suppressHydrationWarning>
      <body
        className={`${inter.variable} font-sans min-h-screen bg-background text-foreground antialiased`}
      >
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
        <ThemeInitializer />
        <AuthInitializer />
        <Toaster />
      </body>
    </html>
  );
}
