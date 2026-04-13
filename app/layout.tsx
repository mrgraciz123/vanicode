import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "VaniCode — Speak. Build. Deploy.",
  description:
    "World's first Hindi voice-to-dApp generator. Speak in Hindi → AI plans + codes + deploys a full-stack Next.js app on Polygon in under 60 seconds. Zero setup, total magic.",
  keywords: [
    "VaniCode", "Hindi AI coding", "voice to app", "dApp generator",
    "Polygon", "Next.js AI", "CODERUSH", "Hinglish developer tools",
  ],
  openGraph: {
    title: "VaniCode — Speak in Hindi. Ship a dApp in 60 seconds.",
    description: "AI Developer Agent for 600M Hindi speakers. Planner + Coder + Reviewer agents. Live code generation. Polygon deployment.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="hi" className={`${inter.variable} ${jetbrainsMono.variable} h-full`}>
      <body
        className="h-full"
        style={{ fontFamily: "var(--font-inter, -apple-system, system-ui, sans-serif)" }}
      >
        {children}
      </body>
    </html>
  );
}
