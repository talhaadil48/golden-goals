import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "School Scheduling System",
  description: "Admin-driven school scheduling and booking system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F7F9F9] text-[#1F2A2E]">
        {children}
      </body>
    </html>
  );
}
