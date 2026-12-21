import type { Metadata } from "next";
import profile from "@/profile";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";
import "./portfolio.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sudhanshuraj.vercel.app"),
  title: { default: `${profile.name} | ${profile.role}`, template: `%s | ${profile.name}` },
  description:
    "Explore Sudhanshu Raj’s voice automation, retrieval and backend projects, from Argus assistive glasses to healthcare software at Clinixs.",
  keywords: [
    "AI Engineer",
    "Backend Engineer",
    "RAG",
    "LangGraph",
    "Multi-Agent Orchestration",
    "TypeScript",
    "Node.js",
    "Python",
    "Portfolio",
  ],
  icons: {
    icon: "/sr-transparent.png",
    apple: "/sr-transparent.png",
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetBrainsMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="w-full font-sans bg-base text-primary">
        <audio id="portfolio-music" src="/blue-hour.mp3" preload="auto" loop />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <div className="logo-intro" aria-hidden="true">
            <div className="wrap">
              <div className="brand">
                <img src="/sr-transparent.png" alt="" width="1610" height="977" fetchPriority="high"/>
              </div>
            </div>
          </div>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
