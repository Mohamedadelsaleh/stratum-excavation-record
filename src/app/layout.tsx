import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Newsreader } from "next/font/google";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-display" });
const text = Newsreader({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "Stratum — excavation record",
  description: "Context register and Harris matrix for a single trench.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <header className="topbar">
          <div className="topbar-in">
            <span className="brand">STRATUM<b>.</b></span>
            <Link className="navlink" href="/">Trench 4</Link>
            <Link className="navlink" href="/finds">Finds</Link>
            <span style={{ flex: 1 }} />
            <span className="num" style={{ fontSize: 12, color: "var(--muted)" }}>
              Context register · single-context recording
            </span>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
