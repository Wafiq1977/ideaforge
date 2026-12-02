import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IdeaForge — Turn Problems Into Possibilities",
  description:
    "IdeaForge adalah platform inovasi berbasis AI yang membantu Anda menemukan peluang, menghasilkan ide, memperoleh rekomendasi yang relevan, dan mengubah ide menjadi rencana tindakan yang terstruktur.",
  keywords: [
    "IdeaForge",
    "AI Innovation",
    "Idea Generator",
    "Recommendation Engine",
    "Innovation Platform",
    "AI Recommendation",
  ],
  authors: [{ name: "IdeaForge" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "IdeaForge — Turn Problems Into Possibilities",
    description:
      "AI-Powered Innovation Discovery & Recommendation Platform. Temukan ide, evaluasi kelayakan, dan ubah menjadi roadmap.",
    siteName: "IdeaForge",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "IdeaForge — Turn Problems Into Possibilities",
    description:
      "AI-Powered Innovation Discovery & Recommendation Platform.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
