import "./globals.css";

export const metadata = {
  title: "Adarsh Rout | Portfolio Hub",
  description: "Data Engineer Dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full w-full overflow-hidden">
      <head />
      <body className="h-full w-full m-0 p-0 overflow-hidden bg-stone-950 text-white antialiased">
        {children}
      </body>
    </html>
  );
}