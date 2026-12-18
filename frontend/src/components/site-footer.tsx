import { Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

export function SiteFooter() {
  const { language } = useLanguage();
  const kn = language === "kn";
  return (
    <footer id="contact" className="bg-[#32115e] text-white">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className={`${kn ? "kannada" : ""} text-lg font-semibold`}>{kn ? "ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್" : "Sri Guru Narasimha Billion Foundation Trust"}</p>
          <p className="mt-3 max-w-md text-sm leading-7 text-white/70">{kn ? "ಸಮುದಾಯದ ದೀರ್ಘಕಾಲೀನ ದತ್ತಿ, ಶಿಕ್ಷಣ ಮತ್ತು ಸಾಮಾಜಿಕ ಕಲ್ಯಾಣಕ್ಕಾಗಿ ಶಾಶ್ವತ ಆರ್ಥಿಕ ಅಡಿಪಾಯ." : "A permanent financial foundation for the long-term charitable, educational and social welfare of the community."}</p>
        </div>
        <div>
          <h3 className="mb-4 font-semibold text-[#f5c928]">{kn ? "ಸಂಪರ್ಕ" : "Contact"}</h3>
          <div className="space-y-3 text-sm text-white/80">
            <a href="tel:+919845191959" className="flex items-center gap-2"><Phone size={16}/> {kn ? "ಕಾರ್ಯದರ್ಶಿ: 98451 91959" : "Secretary: 98451 91959"}</a>
            <a href="tel:+919448548165" className="flex items-center gap-2"><Phone size={16}/> {kn ? "ಖಜಾಂಚಿ: 94485 48165" : "Treasurer: 94485 48165"}</a>
            <p className="flex items-center gap-2"><Mail size={16}/> {kn ? "ಅಧಿಕೃತ ಇಮೇಲ್ ದೃಢೀಕರಣ ಬಾಕಿಯಿದೆ" : "Official email pending verification"}</p>
          </div>
        </div>
        <div>
          <h3 className="mb-4 font-semibold text-[#f5c928]">{kn ? "ಕಚೇರಿ" : "Office"}</h3>
          <p className="flex gap-2 text-sm leading-7 text-white/80"><MapPin size={16} className="mt-1 shrink-0"/> {kn ? "ನೋಂದಾಯಿತ ವಿಳಾಸ ದೃಢೀಕರಣದ ನಂತರ ಇಲ್ಲಿ ಪ್ರಕಟಿಸಲಾಗುತ್ತದೆ." : "Registered address to be confirmed and added through the admin dashboard."}</p>
          <p className="mt-5 text-sm text-white/70">{kn ? "ಕಾರ್ಯದರ್ಶಿಯನ್ನು ಸಂಜೆ 7 ಗಂಟೆಯ ನಂತರ ಸಂಪರ್ಕಿಸಿ." : "Secretary available after 7 PM."}</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:justify-between">
          <p>© 2026 Sri Guru Narasimha Billion Foundation Trust (R.)</p>
          <p>{kn ? "ಆತ್ಮೀಯ ಶುಭಾಶಯಗಳೊಂದಿಗೆ, SGNBF ಟ್ರಸ್ಟ್." : "With warm regards, SGNBF Trust."}</p>
        </div>
      </div>
    </footer>
  );
}
