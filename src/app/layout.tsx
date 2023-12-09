import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Exam Arena AI - AI-Powered Exam Preparation",
    template: "%s | Exam Arena AI",
  },
  description:
    "The most advanced AI-powered exam preparation platform. Transform study materials into flashcards, MCQs, viva sessions, and mock exams. Earn XP, level up, and defeat exam bosses.",
  keywords: [
    "exam preparation",
    "AI tutor",
    "flashcards",
    "MCQ",
    "viva preparation",
    "study platform",
    "gamified learning",
  ],
  openGraph: {
    title: "Exam Arena AI",
    description: "AI-Powered Exam Preparation & Learning Platform",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased`}>
        <div className="min-h-screen bg-background text-foreground font-sans">
          {children}
        </div>
      </body>
    </html>
  );
}
