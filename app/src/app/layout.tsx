import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Company Brain — Enterprise Cognition Platform",
  description: "A federated cognition architecture for the enterprise. 59 components across 6 planes. Agentic AI, MCP + A2A, Zero-Trust Retrieval.",
  openGraph: {
    title: "Company Brain — Enterprise Cognition Platform",
    description: "Federated cognition architecture for the enterprise.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0B1020] text-[#F8FAFC] antialiased">{children}</body>
    </html>
  );
}
