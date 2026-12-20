import type { Metadata } from "next";
import { Noto_Sans_Georgian, Noto_Serif_Georgian } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { SiteHeader } from "@/components/site-header";
import { SubjectBackdrop } from "@/components/subject-backdrop";
import "./globals.css";

const sans = Noto_Sans_Georgian({ variable: "--font-sans", subsets: ["georgian", "latin"] });
const serif = Noto_Serif_Georgian({ variable: "--font-serif", subsets: ["georgian", "latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: "Abiturientebi",
  description: "Teachers, students and sponsors in one place.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <SubjectBackdrop />
        <NextIntlClientProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
