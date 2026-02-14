import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HOSTAL TOGA - Chatbot",
  description: "Chatbot de atención al cliente de Hostal Toga, Toga, Castellón, España. Reservas, pedidos y consultas.",
  keywords: ["Hostal Toga", "restaurante", "reservas", "pedidos", "Toga", "Castellón"],
  authors: [{ name: "Hostal Toga" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "HOSTAL TOGA",
    description: "Restaurante en Toga, Castellón. Reservas y pedidos online.",
    url: "https://hostaltoga.com",
    siteName: "HOSTAL TOGA",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
