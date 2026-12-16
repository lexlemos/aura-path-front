import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { cn } from "@/lib/utils";

const lexend = localFont({
  src: "./fonts/Lexend-VariableFont_wght.ttf",
  variable: "--font-lexend",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aura Lex — Inteligência Jurimétrica & Decisões Auditáveis",
  description:
    "Plataforma jurídica brasileira de inteligência jurimétrica, chat de IA e grafos de decisão auditáveis para processos públicos sem sigilo judicial.",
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
      className={cn("h-full antialiased dark", lexend.variable)}
    >
      <body className="min-h-full flex flex-col font-sans bg-slate-50 dark:bg-[#0b0f17]">
        {children}
      </body>
    </html>
  );
}
