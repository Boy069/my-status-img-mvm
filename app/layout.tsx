// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Activity Upload • Next.js + Prisma + PostgreSQL",
  description: "อัปโหลดรูปกิจกรรม นิสิต • Next.js + Prisma + PostgreSQL",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur border-b" style={{ borderColor: "var(--border)" }}>
          <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
            <Link href="/" className="font-semibold">Activity Upload</Link>
            <nav className="flex items-center gap-3 text-sm">
              <Link href="/student-activities/upload" className="btn-ghost">อัปโหลดรูป</Link>
              <Link href="/students" className="btn-ghost">รายชื่อนิสิต</Link>
              <a href="https://nextjs.org/docs/app" className="btn-ghost" target="_blank" rel="noreferrer">Docs</a>
            </nav>
          </div>
        </header>
        <main className="min-h-[calc(100dvh-56px)] bg-grid">{children}</main>
        <footer className="border-t" style={{ borderColor: "var(--border)" }}>
          <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between text-xs text-muted">
            <p>© {new Date().getFullYear()} Activity Upload</p>
            <p>Next.js • Tailwind</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
