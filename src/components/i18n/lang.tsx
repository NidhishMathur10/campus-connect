"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { dayLabel } from "@/config/mess-checks";
import { messText, translate, type Lang } from "@/lib/i18n/staff";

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

/** Auto-written mess check ticket text in the reader's language; anything else is unchanged. */
export function useMessText() {
  const lang = useLang();
  return useCallback((text: string) => messText(lang, text), [lang]);
}

export function MessText({ text }: { text: string | null | undefined }) {
  return <>{useMessText()(text ?? "")}</>;
}

export function Day({ date }: { date: string }) {
  return <>{dayLabel(date, useLang())}</>;
}

/** A translated phrase, usable from server components too. */
export function T({ k, v }: { k: string; v?: Record<string, string | number> }) {
  return <>{useT()(k, v)}</>;
}
