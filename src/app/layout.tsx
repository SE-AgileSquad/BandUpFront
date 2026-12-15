import { cookies } from "next/headers";
import { LanguageProvider } from "@/i18n/language";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Providers } from "@/providers/providers";
import { siteConfig } from "@/constants/site";
import "./globals.css";

const inter = localFont({
  src: [
    { path: "../../public/fonts/Inter/Inter Regular.otf", weight: "400" },
    { path: "../../public/fonts/Inter/Inter Medium.otf", weight: "500" },
    { path: "../../public/fonts/Inter/Inter SemiBold.otf", weight: "600" },
    { path: "../../public/fonts/Inter/Inter Bold.otf", weight: "700" },
    { path: "../../public/fonts/Inter/Inter ExtraBold.otf", weight: "800" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = (await cookies()).get("bandup-lang")?.value === "fa" ? "fa" : "en";
  return (
    <html lang={lang} dir={lang === "fa" ? "rtl" : "ltr"} suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <LanguageProvider initial={lang}><Providers>{children}</Providers></LanguageProvider>
      </body>
    </html>
  );
}
