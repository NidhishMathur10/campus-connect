"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { translate, type Lang } from "@/lib/i18n/staff";

/** English unless a staff layout says otherwise, so student and admin screens are unaffected. */
const LangContext = createContext<Lang>("en");

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = (): Lang => useContext(LangContext);

export function useT() {
  const lang = useLang();
  return useCallback((text: string, vars?: Record<string, string | number>) => translate(lang, text, vars), [lang]);
}

/** A translated phrase, usable from server components too. */
export function T({ k, v }: { k: string; v?: Record<string, string | number> }) {
  return <>{useT()(k, v)}</>;
}
