import "./globals.css";
import Providers from "./providers";
import { Navbar } from "@/components/Navbar";
import AuthSync from "./AuthSync";

export const metadata = {
  title: "EchoChat",
  description: "Real-time modern chat application",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-black text-white min-h-screen">
        <Providers>
          {/* Sync Clerk user → Convex DB */}
          <AuthSync />

          {/* Global Navbar */}
          <Navbar />

          {/* Pages */}
          <main className="h-[calc(100vh-64px)]">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}