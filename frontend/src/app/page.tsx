"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen, GraduationCap, HeartPulse, Landmark, ShieldCheck, Sparkles, WalletCards } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useLanguage } from "@/components/language-provider";

const objectives = [
  { icon: HeartPulse, title: "Medical Assistance", kn: "ಆರೋಗ್ಯ ಸಹಾಯಧನ", text: "Support for individuals and families facing medical difficulties.", textKn: "ವೈದ್ಯಕೀಯ ಸಂಕಷ್ಟದಲ್ಲಿರುವ ವ್ಯಕ್ತಿಗಳು ಮತ್ತು ಕುಟುಂಬಗಳಿಗೆ ನೆರವು." },
  { icon: GraduationCap, title: "Education", kn: "ವಿದ್ಯಾರ್ಥಿ ವೇತನ", text: "Scholarships and educational assistance.", textKn: "ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಶಿಕ್ಷಣಕ್ಕೆ ನೆರವು." },
  { icon: BookOpen, title: "Veda Adhyayana", kn: "ವೇದಾಧ್ಯಯನ", text: "Support for Vedic studies and learning.", textKn: "ವೇದ ಅಧ್ಯಯನ ಮತ್ತು ಕಲಿಕೆಗೆ ನೆರವು." },
  { icon: ShieldCheck, title: "Pension & Social Welfare", kn: "ಸಾಮಾಜಿಕ ಕಲ್ಯಾಣ", text: "Assistance for poor families, widows, sick individuals and elderly people.", textKn: "ಬಡ ಕುಟುಂಬಗಳು, ವಿಧವೆಯರು, ಅಸ್ವಸ್ಥರು ಮತ್ತು ಹಿರಿಯರಿಗೆ ನೆರವು." },
];

export default function Home() {
  const { language } = useLanguage();
  const kn = language === "kn";
  return (
    <>
      <SiteHeader />
      <main>
        <section className="temple-pattern relative overflow-hidden bg-[#32115e] text-white">
          <div className="container-shell grid min-h-[620px] items-center gap-10 py-14 lg:grid-cols-[1.08fr_.92fr]">
            <div className="relative z-10">
              <h1 className={`${kn ? "kannada" : ""} mt-5 max-w-3xl text-4xl font-bold leading-[1.25] sm:text-5xl lg:text-[58px]`}>{kn ? "ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್" : "Sri Guru Narasimha Billion Foundation Trust"}</h1>
              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-white/70">Sri Guru Narasimha Billion Foundation Trust (R.)</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/donate" className="flex h-14 items-center gap-2 rounded-md bg-[#f5c928] px-7 font-bold text-[#32115e]">{kn ? "ದೇಣಿಗೆ ನೀಡಿ" : "Donate Now"} <WalletCards size={18}/></Link>
                <Link href="/about" className="flex h-14 items-center rounded-md border border-white/30 px-7 font-semibold text-white">{kn ? "ಹೆಚ್ಚು ತಿಳಿಯಿರಿ" : "Learn More"}</Link>
              </div>
            </div>
            <div className="relative mx-auto grid h-[520px] w-full max-w-[500px] place-items-center lg:h-[560px]">
              <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f5c928]/20 blur-[80px]"/>
              <div aria-hidden="true" className="absolute h-[88%] w-[88%] rotate-6 rounded-[2rem] border border-[#f5c928]/35 bg-[#f5c928]/5"/>
              <div className="relative aspect-[684/727] w-full max-w-[430px] overflow-hidden rounded-[1.6rem] border border-[#f5c928]/70 bg-[#170a2d] p-2 shadow-[0_28px_70px_rgba(0,0,0,.45)]">
                <div className="absolute inset-2 overflow-hidden rounded-[1.2rem] border border-white/10">
                  <Image src="/narasimha-devotional.png" alt={kn ? "ಶ್ರೀ ಗುರು ನರಸಿಂಹರ ಭಕ್ತಿಪೂರ್ವಕ ಚಿತ್ರ" : "Devotional image of Sri Guru Narasimha"} fill sizes="(max-width: 540px) calc(100vw - 40px), 500px" loading="eager" className="object-cover"/>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-20">
          <div className="container-shell grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#087bc1]">{kn ? "ಟ್ರಸ್ಟ್ ಕುರಿತು" : "About the Trust"}</p>
              <h2 className={`${kn ? "kannada" : ""} mt-3 text-3xl font-bold leading-tight text-[#32115e] sm:text-4xl`}>{kn ? "ಸಮುದಾಯದ ಶಾಶ್ವತ ನಿಧಿ" : "A lasting fund for the community"}</h2>
              <div className="gold-rule mt-5"/>
              <p className="mt-6 leading-8 text-[#554a61]">{kn ? "ಸಮುದಾಯಕ್ಕೆ ಶಾಶ್ವತ ಆರ್ಥಿಕ ಅಡಿಪಾಯವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸಲು ಈ ಟ್ರಸ್ಟ್ ಸ್ಥಾಪನೆಯಾಯಿತು. ಇದು ಆರೋಗ್ಯ ಸಹಾಯ, ಶಿಕ್ಷಣ, ವೇದಾಧ್ಯಯನ ಮತ್ತು ಸಾಮಾಜಿಕ ಕಲ್ಯಾಣಕ್ಕೆ ನೆರವಾಗುತ್ತದೆ." : "The Trust was established to serve as a permanent financial foundation for the community, supporting medical assistance, education, Veda Adhyayana and social welfare."}</p>
              <Link href="/about" className="mt-7 inline-flex border-b-2 border-[#f5c928] pb-1 font-bold text-[#32115e]">{kn ? "ನಮ್ಮ ಇತಿಹಾಸ ಓದಿ →" : "Read our history →"}</Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Stat value="1954" label={kn ? "ಸಮುದಾಯ ಸಂಘಟನೆ ಸ್ಥಾಪನೆ" : "Community foundation"} />
              <Stat value={kn ? "₹1 ಕೋಟಿ" : "₹1 Cr"} label={kn ? "2014ರ ಮೂಲನಿಧಿ ಮೈಲುಗಲ್ಲು" : "Corpus milestone in 2014"} />
              <Stat value={kn ? "₹5 ಕೋಟಿ" : "₹5 Cr"} label={kn ? "FY 2025ರ ಐತಿಹಾಸಿಕ ಮೈಲುಗಲ್ಲು" : "FY 2025 historical milestone"} />
              <Stat value={kn ? "₹10 ಕೋಟಿ" : "₹10 Cr"} label={kn ? "FY 2030ರ ಮೂಲನಿಧಿ ಗುರಿ" : "FY 2030 corpus target"} featured/>
            </div>
          </div>
        </section>

        <section className="bg-[#075487] py-20 text-white">
          <div className="container-shell">
            <div className="mx-auto max-w-3xl text-center">
              <Sparkles className="mx-auto text-[#f5c928]" size={30}/>
              <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-[#f5c928]">{kn ? "ದೃಷ್ಟಿ 2030" : "Vision 2030"}</p>
              <h2 className={`${kn ? "kannada" : ""} mt-3 text-3xl font-bold sm:text-4xl`}>{kn ? "ಸಾಮಾನ್ಯನ ಅಸಾಮಾನ್ಯ ಶಾಶ್ವತ ನಿಧಿ" : "An extraordinary permanent fund for everyone"}</h2>
              <p className="mt-5 leading-8 text-white/80">{kn ? "FY 2030ರೊಳಗೆ ₹10 ಕೋಟಿ ಮೂಲನಿಧಿ ತಲುಪುವುದು ಮತ್ತು ಈ ಶತಮಾನದ ಅಂತ್ಯದ ಮೊದಲು ₹100 ಕೋಟಿ ಮೂಲನಿಧಿ ನಿರ್ಮಿಸುವುದು ನಮ್ಮ ದೀರ್ಘಕಾಲೀನ ಗುರಿ." : "Building a permanent financial foundation to achieve a ₹10 crore corpus by FY 2030, and ₹100 crore before the end of this century."}</p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-4">
              {[[kn ? "FY 2014" : "FY 2014", kn ? "₹1 ಕೋಟಿ" : "₹1 crore"], [kn ? "FY 2025" : "FY 2025", kn ? "₹5 ಕೋಟಿ" : "₹5 crore"], [kn ? "FY 2030" : "FY 2030", kn ? "₹10 ಕೋಟಿ ಗುರಿ" : "₹10 crore target"], [kn ? "ದೀರ್ಘಕಾಲೀನ" : "Long-term", kn ? "₹100 ಕೋಟಿ" : "₹100 crore"]].map(([year, value], i) =>
                <div key={year} className={`rounded-lg border p-6 ${i === 2 ? "border-[#f5c928] bg-[#32115e]" : "border-white/15 bg-white/5"}`}>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#f5c928]">{year}</p><p className="mt-3 text-xl font-bold">{value}</p>
                </div>
              )}
            </div>
            <p className="mt-8 text-center text-sm font-semibold">{kn ? "ನಿಮ್ಮ ಇಂದಿನ ದೇಣಿಗೆ ಮುಂದಿನ ತಲೆಮಾರುಗಳಿಗೆ ಶಾಶ್ವತ ಆರ್ಥಿಕ ಅಡಿಪಾಯ ನಿರ್ಮಿಸಲು ನೆರವಾಗುತ್ತದೆ." : "Your contribution today helps build a permanent financial foundation for generations to come."}</p>
          </div>
        </section>

        <section id="objectives" className="py-20">
          <div className="container-shell">
            <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold uppercase tracking-[0.18em] text-[#087bc1]">{kn ? "ನಮ್ಮ ಉದ್ದೇಶಗಳು" : "Our Objectives"}</p><h2 className={`${kn ? "kannada" : ""} mt-3 text-3xl font-bold text-[#32115e]`}>{kn ? "ನಾಲ್ಕು ಪ್ರಮುಖ ಕ್ಷೇತ್ರಗಳಲ್ಲಿ ಸೇವೆ" : "Compassion in Four Essential Areas"}</h2></div>
            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {objectives.map(({ icon: Icon, title, kn: titleKn, text, textKn }) =>
                <article key={title} className="card-shadow rounded-lg border border-[#32115e]/8 p-7">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-[#087bc1]/10 text-[#087bc1]"><Icon size={24}/></div>
                  {kn && <p className="kannada mt-5 text-sm font-semibold text-[#087bc1]">{titleKn}</p>}<h3 className={`${kn ? "kannada" : ""} mt-1 text-lg font-bold text-[#32115e]`}>{kn ? titleKn : title}</h3><p className={`mt-3 text-sm leading-7 text-[#6a6071] ${kn ? "kannada" : ""}`}>{kn ? textKn : text}</p>
                </article>
              )}
            </div>
          </div>
        </section>

        <section className="bg-[#f7f4fb] py-20">
          <div className="container-shell grid items-center gap-10 lg:grid-cols-[1fr_.7fr]">
            <div><p className="text-sm font-bold uppercase tracking-[0.18em] text-[#087bc1]">{kn ? "ಅಡಿಪಾಯವನ್ನು ಬಲಪಡಿಸಿ" : "Build the Foundation"}</p><h2 className={`${kn ? "kannada" : ""} mt-3 text-3xl font-bold text-[#32115e] sm:text-4xl`}>{kn ? "ನಿಮ್ಮ ಬೆಂಬಲಕ್ಕೆ ತಕ್ಕ ದೇಣಿಗೆ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ" : "Choose a contribution category that reflects your support"}</h2></div>
            <div className="rounded-xl border border-[#f5c928] bg-white p-8 card-shadow">
              <div className="flex items-start gap-4"><div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#32115e] text-[#f5c928]"><Landmark/></div><div><p className="text-sm text-[#087bc1]">{kn ? "ಮೂಲಧನ ನಿಧಿ" : "Corpus Fund"}</p><h3 className={`${kn ? "kannada" : ""} mt-1 text-xl font-bold text-[#32115e]`}>{kn ? "ಶಾಶ್ವತ ನಿಧಿಗೆ ನಿಮ್ಮ ಬೆಂಬಲ ನೀಡಿ" : "Support the permanent foundation"}</h3><Link href="/donate" className="mt-5 inline-flex rounded-md bg-[#f5c928] px-6 py-3 font-bold text-[#32115e]">{kn ? "ದೇಣಿಗೆ ನೀಡಿ" : "Donate Now"}</Link></div></div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Stat({ value, label, featured = false }: { value: string; label: string; featured?: boolean }) {
  return (
    <div className={`rounded-lg p-6 ${featured ? "bg-[#32115e] text-white" : "border border-[#32115e]/10 bg-[#faf9fc]"}`}>
      <p className={`text-3xl font-bold ${featured ? "text-[#f5c928]" : "text-[#087bc1]"}`}>{value}</p><p className={`mt-2 text-xs font-semibold ${featured ? "text-white/75" : "text-[#65596c]"}`}>{label}</p>
    </div>
  );
}
