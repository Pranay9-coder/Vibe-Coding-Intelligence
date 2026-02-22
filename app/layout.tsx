import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { ToastProvider } from "@/components/Toast";

export const metadata: Metadata = {
  title: "VC Intelligence - Scouting Platform",
  description: "Production-ready VC intelligence and enrichment interface",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <ToastProvider>
          <Sidebar />
          <div className="md:ml-64">
            <Header />
            <main className="bg-gray-50">
              {children}
            </main>
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
