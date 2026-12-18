"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";

type Language = "kn" | "en";

type LanguageContextValue = {
  language: Language;
  toggleLanguage: () => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
let inMemoryLanguage: Language = "kn";

function getLanguageSnapshot(): Language {
  if (typeof window === "undefined") return "kn";
  try {
    const storedLanguage = window.localStorage.getItem("sgnbf-language");
    if (storedLanguage === "en" || storedLanguage === "kn") return storedLanguage;
    return inMemoryLanguage;
  } catch {
    return inMemoryLanguage;
  }
}

function getServerLanguageSnapshot(): Language {
  return "kn";
}

function subscribeToLanguage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("sgnbf-language-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("sgnbf-language-change", onChange);
  };
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguageSnapshot, getServerLanguageSnapshot);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function toggleLanguage() {
    const nextLanguage = getLanguageSnapshot() === "kn" ? "en" : "kn";
    inMemoryLanguage = nextLanguage;
    try {
      window.localStorage.setItem("sgnbf-language", nextLanguage);
    } catch (error) {
      console.warn("Could not persist the language preference.", error);
    }
    document.documentElement.lang = nextLanguage;
    window.dispatchEvent(new Event("sgnbf-language-change"));
  }

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
