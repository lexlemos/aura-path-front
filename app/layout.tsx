import type { Metadata } from "next";
import localFont from "next/font/local";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const lexend = localFont({
  src: "./fonts/Lexend-VariableFont_wght.ttf",
  variable: "--font-lexend",
  weight: "100 900",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aura Lex — Jurimetria Prática em Processos Públicos",
  description:
    "Consulte o padrão decisório de Juízes e Varas em linguagem natural e receba argumentos acompanhados do link direto para as sentenças públicas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={cn(
        "h-full antialiased dark scroll-smooth",
        lexend.variable,
        newsreader.variable,
        inter.variable,
        jetbrainsMono.variable
      )}
    >
      <body className="min-h-full flex flex-col font-sans bg-slate-50 dark:bg-[#0D1117]">
        {children}
      </body>
    </html>
  );
}
