import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ocean Marine | Ship Sale, Purchase and Newbuilding",
  description: "Ship sale, purchase, newbuilding, bidding and marine services.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
