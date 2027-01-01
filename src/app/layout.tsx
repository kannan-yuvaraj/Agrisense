import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgriSense: should I water today?",
  description: "Live weather turned into plain farming advice, with a notebook for your land, your work and your reminders.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
