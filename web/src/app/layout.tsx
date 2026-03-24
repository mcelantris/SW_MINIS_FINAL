import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import Navigation from "./components/Navigation";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Star Wars Miniatures Manager",
  description: "Gestiona tus ejércitos de miniaturas Star Wars",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className={`${inter.className} min-h-full flex flex-col bg-zinc-50 dark:bg-zinc-950`}>
        <SessionProvider>
          <Navigation />
          <main className="flex-1">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
