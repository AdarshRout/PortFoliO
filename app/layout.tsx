import type { Metadata } from "next";
import "./globals.css"; // This links your Tailwind styles

export const metadata: Metadata = {
  title: "Adarsh Rout | Portfolio Hub",
  description: "Engineer & Brand Strategist Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased m-0 p-0 bg-stone-950 overflow-hidden">
        {children}
      </body>
    </html>
  );
}