import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Edu ඉස්කෝලෙ LK | දරුවන්ට ආදරයෙන් දැනුම ලබාදෙන අලුත් ඉස්කෝලයක්",
  description:
    "පෙරපාසලේ සිට 5 ශ්‍රේණිය දක්වා සිංහලෙන් AI සහ කතා මූලික අධ්‍යාපනය",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="si" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FFFDF7] text-slate-800">
        {children}
      </body>
    </html>
  );
}
