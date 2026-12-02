import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { KonamiListener } from "@/components/KonamiListener";
import { AIAssistantWidget } from "@/components/AIAssistantWidget";
import { RecruiterWidget } from "@/components/RecruiterWidget";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Poola Tejesh | AI/ML Engineer · Generative AI · AI Systems",
  description: "Poola Tejesh — AI/ML Engineer focused on Generative AI, retrieval systems, agentic workflows and practical intelligent products.",
  keywords: ["Poola Tejesh", "AI/ML Engineer", "Generative AI", "RAG", "Agentic AI", "Machine Learning", "AI Systems", "Portfolio"],
  authors: [{ name: "Tejesh" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://tejesh.ai",
    title: "Poola Tejesh | AI/ML Engineer · Generative AI · AI Systems",
    description: "AI/ML Engineer focused on Generative AI, retrieval systems, agentic workflows and practical intelligent products.",
    siteName: "Poola Tejesh — Engineering Journey",
    images: [{ url: "/Tejesh_photo.jpg", width: 800, height: 600, alt: "Poola Tejesh — AI/ML Engineer" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tejesh | Python Developer, Data Scientist & Data Analyst",
    description: "I build intelligent systems, machine learning solutions, and scalable applications that solve real-world problems.",
    images: ["/Tejesh_photo.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-black text-white antialiased overflow-x-hidden`}>
        <Navbar />
        <KonamiListener />
        {children}
        <AIAssistantWidget />
        <RecruiterWidget />
      </body>
    </html>
  );
}
