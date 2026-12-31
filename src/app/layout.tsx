import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "2027 AI Career Companion",
  description:
    "Personal 2027 learning journal, AI Engineer & Agentic AI academy, TCS NQT prep centre, and career tracker.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Fraunces:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=JetBrains+Mono:wght@400;500&family=Patrick+Hand&display=swap"
        />
      </head>
      <body className="antialiased selection:bg-yellow selection:text-charcoal">
        {children}
      </body>
    </html>
  );
}
