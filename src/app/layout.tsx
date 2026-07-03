import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "KubeGuest",
  description:
    "A Kubernetes guestbook app that teaches deployments, services, persistence, and configuration."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link className="brand" href="/" aria-label="KubeGuest home">
            KubeGuest
          </Link>
          <nav className="site-nav" aria-label="Primary navigation">
            <Link href="/">Guestbook</Link>
            <Link href="/learn">Learn</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
