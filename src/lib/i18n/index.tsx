"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { en, type DictKey } from "./en";
import { hi } from "./hi";

export type { DictKey } from "./en";

export type Locale = "en" | "hi";
const dicts = { en, hi };

const LangCtx = createContext<{
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: DictKey, vars?: Record<string, string | number>) => string;
}>({
  locale: "en",
  setLocale: () => {},
  t: (k) => en[k],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");
  const t = (key: DictKey, vars?: Record<string, string | number>) => {
    let s: string = dicts[locale][key] ?? en[key];
    if (vars)
      for (const [k, v] of Object.entries(vars))
        s = s.replace(`{${k}}`, String(v));
    return s;
  };
  return (
    <LangCtx.Provider value={{ locale, setLocale, t }}>
      {children}
    </LangCtx.Provider>
  );
}

export function useLang() {
  return useContext(LangCtx);
}
