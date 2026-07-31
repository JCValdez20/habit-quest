import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";
import NextTopLoader from "nextjs-toploader";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Habit Quest",
  description: "Track your habits and achieve your goals",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className={`${manrope.variable} h-full antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <NextTopLoader color="#E8A93D" height={3} showSpinner={false} />
          <Toaster
            position="top-right"
            toastOptions={{
              className: "font-manrope border border-[#14181B]/10 dark:border-white/10 bg-white dark:bg-[#2a2424] text-[#14181B] dark:text-white shadow-xl rounded-2xl",
            }}
          />

          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}