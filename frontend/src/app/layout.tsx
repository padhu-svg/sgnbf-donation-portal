import type { Metadata } from "next";
import { Noto_Sans_Kannada, Poppins } from "next/font/google";
import { LanguageProvider } from "@/components/language-provider";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });
const kannada = Noto_Sans_Kannada({ subsets: ["kannada"], weight: ["400", "500", "600", "700"], variable: "--font-kannada" });

export const metadata: Metadata = {
  title: "Sri Guru Narasimha Billion Foundation Trust",
  description: "Official donation portal for Sri Guru Narasimha Billion Foundation Trust",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="kn" className={`${poppins.variable} ${kannada.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
