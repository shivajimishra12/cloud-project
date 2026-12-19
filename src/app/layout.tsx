import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudWise — Cloud Service Model & Cost Advisor",
  description: "ABES Cloud workload estimator, cost comparator, and 24-hour elasticity simulator.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
