import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Car Configurator",
  description:
    "Pick an icon, an Audi Sport model, or a BMW M car, customize paint, wheels, wing and stance, and see accurate real-world specs.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased text-zinc-100">{children}</body>
    </html>
  );
}
