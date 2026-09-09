import "../globals.css";
import React from "react";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { cookies } from "next/headers";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Providers from "@/providers/Providers";
import { TextDirection } from "@base-ui/react";
import { getMessages } from "next-intl/server";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

const cairoFont = Cairo({
  variable: "--font-cairo",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CEO App",
};

const themeScriptProps =
  typeof window === "undefined"
    ? undefined
    : ({ type: "application/json" } as const);

export default async function Layout({ children, params }: Props) {
  const cookieStore = await cookies();

  const savedTheme = cookieStore.get("theme")?.value || "system";

  const { locale } = await params;

  const direction: TextDirection = locale === "ar" ? "rtl" : "ltr";

  const messages = await getMessages();

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html
      suppressHydrationWarning
      lang={locale}
      dir={direction}
      className={`${cairoFont.variable} h-full`}
    >
      <body>
        {/*<Providers themeScriptProps={themeScriptProps} savedTheme={savedTheme} locale={locale} direction={direction} messages={messages} >*/}
          <div className="flex flex-col min-h-screen w-full overflow-x-hidden">
            {/*<Navbar />*/}
            <main className="flex-1 w-full overflow-x-hidden">{children}</main>
            {/*<Footer />*/}
          </div>
        {/*</Providers>*/}
      </body>
    </html>
  );
}
