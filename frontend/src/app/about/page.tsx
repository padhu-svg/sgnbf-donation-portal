"use client";

import { CalendarDays } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useLanguage } from "@/components/language-provider";

const milestonesEn = [
  ["1954", "Koota Maha Jagattu established"],
  ["April 2003", "First Vishwa Koota Sammelan at Saligrama"],
  ["2004", "Trust established with ₹1 lakh initial corpus"],
  ["2008", "Annual-income-based charitable assistance commenced"],
  ["March 2014", "Corpus reached ₹1 crore"],
  ["2021", "Passing of late Parameshwara Basri"],
  ["FY 2025", "Corpus crossed ₹5 crore"],
  ["FY 2030", "Target: ₹10 crore corpus"],
  ["Long-term", "Vision: ₹100 crore corpus"],
];

const milestonesKn = [
  ["1954", "ಕೂಟ ಮಾಹಾ ಜಗತ್ತು ಸ್ಥಾಪನೆ"],
  ["ಏಪ್ರಿಲ್ 2003", "ಸಾಲಿಗ್ರಾಮದಲ್ಲಿ ಪ್ರಥಮ ವಿಶ್ವ ಕೂಟ ಸಮ್ಮೇಳನ"],
  ["2004", "₹1 ಲಕ್ಷ ಆರಂಭಿಕ ಮೂಲಧನದೊಂದಿಗೆ ಟ್ರಸ್ಟ್ ಸ್ಥಾಪನೆ"],
  ["2008", "ವಾರ್ಷಿಕ ಆದಾಯದಿಂದ ಸಮಾಜಸೇವಾ ಸಹಾಯ ಆರಂಭ"],
  ["ಮಾರ್ಚ್ 2014", "ಮೂಲಧನ ₹1 ಕೋಟಿ ತಲುಪಿತು"],
  ["2021", "ದಿ| ಪರಮೇಶ್ವರ ಬಾಸ್ರಿಗಳ ನಿಧನ"],
  ["FY 2025", "ಮೂಲಧನ ₹5 ಕೋಟಿ ದಾಟಿತು"],
  ["FY 2030", "₹10 ಕೋಟಿ ಮೂಲಧನದ ಗುರಿ"],
  ["ದೀರ್ಘಕಾಲೀನ", "₹100 ಕೋಟಿ ಮೂಲಧನದ ದೃಷ್ಟಿ"],
];

const kannadaHistory = [
  "ಭರತಖಂಡದ ವಿಪ್ರ ಸಮುದಾಯಗಳಲ್ಲಿ ಒಂದಾದ ಪುರಾತನ ಉಡುಪಿ ಜಿಲ್ಲೆಯ ಶ್ರೀ ಕ್ಷೇತ್ರ ಸಾಲಿಗ್ರಾಮದಲ್ಲಿ ವಿರಾಜಮಾನರಾಗಿರುವ ಶ್ರೀ ಗುರು ನರಸಿಂಹ ದೇವರನ್ನೇ ಗುರು ಹಾಗೂ ದೇವರು ಎಂದು ನಂಬಿ ಆರಾಧಿಸಿಕೊಂಡು ಬಂದಂತಹ ಕೂಟ ಬ್ರಾಹ್ಮಣ ಸಮಾಜದ ಏಕೈಕ ಸಂಘಟನೆಯಾದ ಕೂಟ ಮಾಹಾ ಜಗತ್ತು, ಕೇಂದ್ರಸಂಸ್ಥೆ, ಸಾಲಿಗ್ರಾಮ, ವು ಹಲವಾರು ದಶಕಗಳ ಪ್ರಯತ್ನದಿಂದ 1954 ರಲ್ಲಿ ಅಸ್ತಿತ್ವಕ್ಕೆ ಬಂದು ಐದು ದಶಕಗಳು ಸಂದರೂ ಬ್ರಾಹ್ಮಣರ ಆರ್ಥಿಕಾಭಿವೃದ್ಧಿಗೆ ಯಾವುದೇ ನಿರ್ದಿಷ್ಟ ಯೋಜನೆ ಇಲ್ಲದಿರುವುದನ್ನು ಮನಗಂಡು, ಎಪ್ರಿಲ್ 2003 ರರಲ್ಲಿ ಸಾಲಿಗ್ರಾಮದಲ್ಲಿ ಜರಗಿದ ಚಾರಿತ್ರಿಕ ಪ್ರಥಮ ವಿಶ್ವ ಕೂಟ ಸಮ್ಮೇಳನದಲ್ಲಿ ಪ್ರಸ್ತಾಪನೆಗೊಂಡು, 2004 ರರಲ್ಲಿ ಸ್ಥಾಪನೆಯಾದುದೇ ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್.",
  "ದಿ|ಪರಮೇಶ್ವರ ಬಾಸ್ರಿಗಳ ಅಧ್ಯಕ್ಷತೆಯಲ್ಲಿ 2004-05 ರಲ್ಲಿ ಮೂಲಧನ ₹ 1 ಲಕ್ಷದಿಂದ ಪ್ರಾರಂಭಗೊಂಡು 2008 ರಿಂದ ಅದರ ವಾರ್ಷಿಕ ಉತ್ಪತ್ತಿಯಿಂದ ಸಹಾಯಧನದ ವಿತರಣೆಯನ್ನು ಆರೋಗ್ಯ ಸಹಾಯಧನ, ವಿದ್ಯಾರ್ಥಿ ವೇತನ, ವೇದಾಧ್ಯಯನ, ಇತ್ಯಾದಿ ಸಾಮಾಜಿಕ ಹಿತಕ್ಕಾಗಿ ಪ್ರಾರಂಭಿಸಿ ಮತ್ತೆ ಮಾರ್ಚ್ 2014ಕ್ಕೆ ತನ್ನ ದಶಮ ವರ್ಷದಲ್ಲಿ ಮೂಲನಿಧಿ ₹ 1 ಕೋಟಿಯ ಗುರಿಯನ್ನು ತಲುಪಿದುದು ಫೌಂಡೇಶನ್ ಸಾಗಿ ಬಂದ ದಾರಿಯ ಸಾಧನೆಯಲ್ಲಿ ಪ್ರಥಮ ಮೈಲುಗಲ್ಲು!",
  "ತನ್ಮಧ್ಯೆ 2021 ರಲ್ಲಿ ಪರಮೇಶ್ವರ ಬಾಸ್ರಿಗಳು ವಿಧಿವಶರಾದ ಬಳಿಕ ಬೆನ್ನೆಲುಬಾಗಿ ನಿಂತವರು ಈಗಿನ ಕಾರ್ಯದರ್ಶಿಗಳಾದ ಬೆಂಗಳೂರಿನ CA M ರಾಘವೇಂದ್ರ ಮಯ್ಯರು. ಇದೇ ಕಳೆದ FY 2025 ರ ತನ್ನ 20 ಸಂವತ್ಸರಗಳನ್ನು ಪೂರೈಸಿದ ವಿಂಶತಿ ವರ್ಷಕ್ಕೆ ಮೂಲಧನ ₹5 ಕೋಟಿ ಯ ಗುರಿಯನ್ನು ಶ್ರೀ ಯುತ ಇ ಗೋಪಾಲಕೃಷ್ಣ ಹೇರಳೆಯವರ ನೂತನ ಅಧ್ಯಕ್ಷತೆಯಲ್ಲಿ ಹಾಗೂ 900ಕ್ಕೂ ಮಿಕ್ಕಿದ ಆಜೀವ ಸದಸ್ಯರು ಹಾಗೂ ಇತರ ಸದಸ್ಯರು, ಅಂಗಸಂಸ್ಥೆಯ ಪದಾಧಿಕಾರಿಗಳ ತುಂಬು ಸಹಕಾರದಿಂದ ಯಶಸ್ವಿಯಾದುದು ಸಾಧನೆಯ ಇನ್ನೊಂದು ಮೈಲುಗಲ್ಲು.",
  "ಕಾಲಾತೀತವಾದ ಫೌಂಡೇಶನ್ನಿನ ಗುರಿ ಈ ಶತಮಾನಕ್ಕೆ ಮುಂಚಿತವಾಗಿ ₹ 100 ಕೋಟಿಯ ಮೂಲ ಧನದ ಸಂಗ್ರಹಣೆಯನ್ನು ತಲುಪಿ, ಸಮಾಜದ ಬಹುಮುಖಿ ಏಳಿಗೆಗೆ ಸುಭದ್ರ ಆರ್ಥಿಕ ಅಡಿಪಾಯ ಹಾಕುವ ಅಂಗವಾಗಿ ಇದೀಗ FY 2030 ಕ್ಕೆ ₹10 ಕೋಟಿ ಮೂಲ ಧನ ಸಂಗ್ರಹಣೆಯನ್ನು ತಲುಪಿಸುವ ಗುರಿ ಮತ್ತು ಭಾರ ವಾಮನ ಮೂರ್ತಿಯು ತ್ರಿವಿಕ್ರಮನಾಗುವಂತೆ ನಮ್ಮ ನಿಮ್ಮೆಲ್ಲರ ಮೇಲಿದೆ. ಈ ದಿಶೆಯಲ್ಲಿ ಇದು \"ಶ್ರೀ ಸಾಮಾನ್ಯನ ಅಸಾಮಾನ್ಯ ಶಾಶ್ವತ ನಿಧಿ\"ಯಾಗಿ 'ವಸುದೈವ ಕುಟುಂಬಕಂ' ಎಂಬ ಧ್ಯೇಯವಾಕ್ಕದಿಂದ ಜಗತ್ತಿನ ಹಿತಕ್ಕಾಗಿರುವ ಈ ಯೋಜನೆಯನ್ನು ಯಶಸ್ವಿಗೊಳಿಸಲು, ತಮ್ಮ ಶಕ್ತ್ಯಾನುಸಾರ ದೇಣಿಗೆಗಾಗಿ ವಿನಂತಿಸುತ್ತೇವೆ.",
  "ತನ್ಮಧ್ಯೆ ಬ್ರಹ್ಮಾಂಡದೊಡೆಯ ಶ್ರೀ ಗುರು ನರಸಿಂಹ ದೇವರ ಕೃಪೆಯು ವಿಶೇಷವಾಗಿ ತಮ್ಮ ಜೀವಿತದ ಅವಧಿಯಲ್ಲಿ ಅನವರತ ಇರಲೆಂದು ಪ್ರಾರ್ಥಿಸುತ್ತೇವೆ.",
];

const englishHistory = [
  "Among the Brahmin communities of India, the Koota community, who believe in and worship Sri Guru Narasimha, the deity of Sri Kshetra Saligrama, Udupi district, have their association, Koota Maha Jagattu, Central Organisation, Saligrama, established in 1954 after several decades of effort.",
  "Recognising the need for a dedicated initiative towards the economic development of the community, Sri Guru Narasimha Billion Foundation Trust was established in 2004 following the first Vishwa Koota Sammelan held at Saligrama in April 2003.",
  "The Trust began with an initial corpus of ₹1 lakh under the chairmanship of the late Parameshwara Basri. From 2008 onwards, assistance was distributed from its annual income towards medical aid, scholarships, Veda Adhyayana and other social welfare activities.",
  "In March 2014, the Trust achieved its first major milestone by reaching a corpus fund of ₹1 crore.",
  "Following the passing of Parameshwara Basri in 2021, the Trust continued its journey with the support of its present Secretary, CA M. Raghavendra Maiya.",
  "Completing 20 years in FY 2025, the Trust successfully crossed a corpus fund of ₹5 crore under the new chairmanship of Shri E. Gopalakrishna Herale, with the support of more than 900 lifetime members, other members and affiliated organisations.",
  "The Trust has a long-term vision of building a corpus fund of ₹100 crore before the end of this century.",
  "Its immediate objective is to achieve a corpus fund of ₹10 crore by FY 2030, coinciding with its 25th year.",
  "The Trust appeals to everyone to contribute generously according to their capacity, whether as a Donor contributing ₹1 lakh or by contributing at least one day's income every year.",
  "The donated corpus is intended to remain intact beyond the donor's lifetime, with its earned interest utilised for charitable purposes in accordance with applicable law and the Trust Deed.",
  "We pray for the blessings of Sri Guru Narasimha for the well-being and prosperity of everyone.",
];

export default function AboutPage() {
  const { language } = useLanguage();
  const kn = language === "kn";
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-[#32115e] py-16 text-white"><div className="container-shell"><p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f5c928]">{kn ? "ನಮ್ಮ ಪಯಣ" : "Our Journey"}</p><h1 className={`${kn ? "kannada" : ""} mt-3 text-4xl font-bold`}>{kn ? "ನಮ್ಮ ಇತಿಹಾಸ" : "Our History"}</h1><p className="mt-4 text-white/70">{kn ? "ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್ ಕುರಿತು" : "About Sri Guru Narasimha Billion Foundation Trust"}</p></div></section>
        <section className="py-16">
          <div className="container-shell grid gap-14 lg:grid-cols-[.8fr_1.2fr]">
            <aside><div className="sticky top-36 rounded-lg border border-[#32115e]/10 bg-[#f7f4fb] p-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#087bc1]">{kn ? "ಟ್ರಸ್ಟ್ ಸಂಕ್ಷಿಪ್ತವಾಗಿ" : "Trust in brief"}</p><dl className="mt-5 space-y-5 text-sm"><div><dt className="text-[#817688]">{kn ? "ಸ್ಥಾಪನೆ" : "Established"}</dt><dd className="mt-1 font-bold text-[#32115e]">2004</dd></div><div><dt className="text-[#817688]">{kn ? "ಆರಂಭಿಕ ಮೂಲಧನ" : "Initial corpus"}</dt><dd className="mt-1 font-bold text-[#32115e]">{kn ? "₹1 ಲಕ್ಷ" : "₹1 lakh"}</dd></div><div><dt className="text-[#817688]">{kn ? "FY 2030ರ ಗುರಿ" : "FY 2030 goal"}</dt><dd className="mt-1 font-bold text-[#32115e]">{kn ? "₹10 ಕೋಟಿ" : "₹10 crore"}</dd></div><div><dt className="text-[#817688]">{kn ? "ದೀರ್ಘಕಾಲೀನ ದೃಷ್ಟಿ" : "Long-term vision"}</dt><dd className="mt-1 font-bold text-[#32115e]">{kn ? "₹100 ಕೋಟಿ" : "₹100 crore"}</dd></div></dl></div></aside>
            <article>
              <div className={`rounded-lg border-l-4 border-[#f5c928] bg-[#f7f4fb] p-7 ${kn ? "kannada" : ""}`}>
                <h2 className="mb-5 text-sm font-bold uppercase tracking-[0.16em] text-[#087bc1]">{kn ? "ಟ್ರಸ್ಟ್ ಇತಿಹಾಸ" : "Trust history"}</h2>
                <div className={`space-y-5 leading-8 ${kn ? "text-base font-medium leading-9 text-[#32115e]" : "text-[#554a61]"}`}>
                  {(kn ? kannadaHistory : englishHistory).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </div>
              <h2 className="mt-12 text-2xl font-bold text-[#32115e]">{kn ? "ಐತಿಹಾಸಿಕ ಕಾಲರೇಖೆ" : "Historical timeline"}</h2>
              <div className="mt-6 border-l-2 border-[#f5c928]">
                {(kn ? milestonesKn : milestonesEn).map(([year, text]) => <div key={year} className="relative ml-5 pb-7"><div className="absolute -left-[29px] top-1 h-4 w-4 rounded-full border-2 border-[#f5c928] bg-white"><CalendarDays className="sr-only" /></div><p className="text-sm font-bold text-[#087bc1]">{year}</p><p className="mt-1 text-[#554a61]">{text}</p></div>)}
              </div>
            </article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
