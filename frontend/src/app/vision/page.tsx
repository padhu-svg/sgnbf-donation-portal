"use client";

import Link from "next/link";
import { Target } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useLanguage } from "@/components/language-provider";

export default function VisionPage() {
  const { language } = useLanguage();
  const kn = language === "kn";
  const milestones = kn
    ? [["FY 2014", "₹1 ಕೋಟಿ", "ಐತಿಹಾಸಿಕ ಮೈಲುಗಲ್ಲು"], ["FY 2025", "₹5 ಕೋಟಿ", "ಐತಿಹಾಸಿಕ ಮೈಲುಗಲ್ಲು"], ["FY 2030", "₹10 ಕೋಟಿ", "ಮೂಲಧನದ ಗುರಿ"], ["ದೀರ್ಘಕಾಲೀನ", "₹100 ಕೋಟಿ", "ಶತಮಾನದ ದೃಷ್ಟಿ"]]
    : [["FY 2014", "₹1 crore", "Historical milestone"], ["FY 2025", "₹5 crore", "Historical milestone"], ["FY 2030", "₹10 crore", "Target corpus"], ["Long-term", "₹100 crore", "Century vision"]];

  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-[#32115e] py-20 text-white">
          <div className="container-shell text-center">
            <Target className="mx-auto text-[#f5c928]" size={42} />
            <p className="mt-5 text-sm font-bold uppercase tracking-[0.2em] text-[#f5c928]">{kn ? "ದೃಷ್ಟಿ 2030" : "Vision 2030"}</p>
            <h1 className={`${kn ? "kannada" : ""} mx-auto mt-4 max-w-4xl text-4xl font-bold sm:text-5xl`}>{kn ? "ಶಾಶ್ವತ ಆರ್ಥಿಕ ಅಡಿಪಾಯ ನಿರ್ಮಾಣ" : "Building a permanent financial foundation"}</h1>
          </div>
        </section>
        <section className="py-16">
          <div className="container-shell">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className={`${kn ? "kannada" : ""} text-3xl font-bold text-[#32115e]`}>{kn ? "₹10 ಕೋಟಿಯ ಮೂಲಧನದ ಗುರಿ" : "Our ₹10 crore corpus goal"}</h2>
              <p className={`${kn ? "kannada" : ""} mt-5 leading-8 text-[#62586a]`}>{kn ? "FY 2030ರೊಳಗೆ ₹10 ಕೋಟಿ ಮೂಲನಿಧಿ ತಲುಪುವುದು ಮತ್ತು ಈ ಶತಮಾನದ ಅಂತ್ಯದ ಮೊದಲು ₹100 ಕೋಟಿ ಮೂಲಧನ ನಿರ್ಮಿಸುವುದು ಟ್ರಸ್ಟ್‌ನ ಗುರಿಯಾಗಿದೆ." : "The Trust aims to reach a corpus fund of ₹10 crore by FY 2030, with a long-term ambition of ₹100 crore before the end of this century."}</p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-4">
              {milestones.map(([year, value, text], index) => <article key={year} className={`rounded-lg p-7 ${index === 2 ? "bg-[#32115e] text-white" : "border border-[#32115e]/10 bg-white"}`}><p className={`text-xs font-bold uppercase tracking-[0.16em] ${index === 2 ? "text-[#f5c928]" : "text-[#087bc1]"}`}>{year}</p><p className={`mt-4 text-2xl font-bold ${index === 2 ? "text-[#f5c928]" : "text-[#32115e]"}`}>{value}</p><p className={`mt-2 text-sm ${index === 2 ? "text-white/70" : "text-[#706578]"}`}>{text}</p></article>)}
            </div>
            <div className="mt-12 rounded-xl border border-[#f5c928]/60 bg-[#f7f4fb] p-8 text-center">
              <p className="text-lg font-semibold text-[#32115e]">{kn ? "ನಿಮ್ಮ ಇಂದಿನ ದೇಣಿಗೆ ಮುಂದಿನ ತಲೆಮಾರುಗಳಿಗೆ ಶಾಶ್ವತ ಆರ್ಥಿಕ ಅಡಿಪಾಯ ನಿರ್ಮಿಸಲು ನೆರವಾಗುತ್ತದೆ." : "Your contribution today helps build a permanent financial foundation for generations to come."}</p>
              <Link href="/donate" className="mt-6 inline-flex rounded-md bg-[#f5c928] px-7 py-3 font-bold text-[#32115e]">{kn ? "ಮೂಲಧನಕ್ಕೆ ಕೊಡುಗೆ ನೀಡಿ" : "Contribute to the Corpus"}</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
