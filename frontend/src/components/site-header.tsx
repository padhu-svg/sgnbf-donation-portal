"use client";

import Link from "next/link";
import Image from "next/image";
import { HeartHandshake, Languages, Menu, Phone, X } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/components/language-provider";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { language, toggleLanguage } = useLanguage();

  const nav = [
    [language === "kn" ? "ಮುಖಪುಟ" : "Home", "/"],
    [language === "kn" ? "ನಮ್ಮ ಬಗ್ಗೆ" : "About", "/about"],
    [language === "kn" ? "ದೃಷ್ಟಿ 2030" : "Vision 2030", "/vision"],
    [language === "kn" ? "ಉದ್ದೇಶಗಳು" : "Objectives", "/#objectives"],
    [language === "kn" ? "ಸಂಪರ್ಕ" : "Contact", "/#contact"],
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#f5c928]/30 bg-white/95 backdrop-blur">
      <div className="bg-[#32115e] text-white">
        <div className="container-shell flex h-9 items-center justify-between text-xs">
          <div className="ml-auto flex items-center gap-4">
            <a href="tel:+919845191959" className="flex items-center gap-1.5"><Phone size={13}/> 98451 91959</a>
            <button onClick={toggleLanguage} className="flex items-center gap-1.5 border-l border-white/20 pl-4" aria-label={language === "kn" ? "Switch to English" : "Switch to Kannada"}>
              <Languages size={14}/> {language === "kn" ? "English" : "ಕನ್ನಡ"}
            </button>
          </div>
        </div>
      </div>
      <div className="container-shell flex h-20 items-center justify-between">
        <Link href="/" className="flex max-w-[70%] items-center gap-3">
          <Image src="/trust-logo.png" alt="Sri Guru Narasimha Billion Foundation Trust logo" width={512} height={512} className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14" />
          <div className="leading-tight">
            <p className={`${language === "kn" ? "kannada" : ""} text-[12px] font-semibold text-[#32115e] sm:text-[14px]`}>{language === "kn" ? "ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್" : "Sri Guru Narasimha Billion Foundation Trust"}</p>
            <p className="mt-1 text-[9px] font-semibold tracking-[0.12em] text-[#087bc1] sm:text-[11px]">{language === "kn" ? "ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್ (ರಿ.)" : "SRI GURU NARASIMHA BILLION FOUNDATION TRUST (R.)"}</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex">
          {nav.map(([label, href]) => <a key={href} href={href} className="text-sm font-semibold text-[#32115e] hover:text-[#087bc1]">{label}</a>)}
          <Link href="/donate" className="flex h-11 items-center gap-2 rounded-md bg-[#f5c928] px-5 text-sm font-bold text-[#32115e] shadow-[0_8px_20px_rgba(245,201,40,.25)]">
            <HeartHandshake size={18}/> {language === "kn" ? "ದೇಣಿಗೆ" : "Donate"}
          </Link>
        </nav>
        <button className="text-[#32115e] lg:hidden" aria-label={open
          ? language === "kn" ? "ಮೆನು ಮುಚ್ಚಿ" : "Close menu"
          : language === "kn" ? "ಮೆನು ತೆರೆಯಿರಿ" : "Open menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>
          {open ? <X/> : <Menu/>}
        </button>
      </div>
      <nav id="mobile-navigation" hidden={!open} className="border-t border-[#32115e]/10 bg-white px-5 py-5 lg:hidden">
        <div className="flex flex-col gap-4">
          {nav.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="font-semibold text-[#32115e]">{label}</a>)}
          <Link href="/donate" onClick={() => setOpen(false)} className="rounded-md bg-[#f5c928] px-5 py-3 text-center font-bold text-[#32115e]">{language === "kn" ? "ದೇಣಿಗೆ ನೀಡಿ" : "Donate Now"}</Link>
        </div>
      </nav>
    </header>
  );
}
