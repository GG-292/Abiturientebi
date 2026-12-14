import type { Metadata } from "next";
import { Noto_Sans_Georgian } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { SiteHeader } from "@/components/site-header";
import { DemoBanner } from "@/components/demo-banner";
import "./globals.css";

const sans = Noto_Sans_Georgian({ variable: "--font-sans", subsets: ["georgian", "latin"] });

export const metadata: Metadata = {
  title: "Abiturientebi",
  description: "Teachers, students and sponsors in one place.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${sans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <NextIntlClientProvider>
          <DemoBanner />
          <SiteHeader />
          <main className="flex-1">{children}</main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
