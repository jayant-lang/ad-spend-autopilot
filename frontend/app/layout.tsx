import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ad Spend Autopilot | Autonomous Performance Marketing Platform",
  description:
    "An AI-powered autonomous performance marketing operations platform that continuously analyzes advertising performance, recommends and safely executes optimization actions, learns from historical campaign outcomes, and keeps humans in control of high-risk decisions. Built with RocketRide.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-dark-900 text-slate-100 antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
