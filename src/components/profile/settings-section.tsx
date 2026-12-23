"use client";

import { useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useT } from "@/components/i18n/lang";
import { saveLanguage } from "@/lib/i18n/actions";
import type { Lang } from "@/lib/i18n/staff";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

const subscribe = () => () => {};

const option = (on: boolean) =>
  cn("flex h-12 flex-1 items-center justify-center gap-2 rounded-lg border text-sm font-bold", on ? "border-primary bg-primary text-primary-fg" : "border-border bg-surface text-text hover:bg-surface-2");

/** Theme for every role; language for the roles that have Hindi screens. */
export function SettingsSection({ language }: { language: Lang | null }) {
  const t = useT();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const [pending, start] = useTransition();
  const current = mounted ? (theme ?? "system") : "system";

  return (
    <section className="space-y-4 rounded-lg border border-border bg-surface p-5">
      <h2 className="eyebrow">{t("Settings")}</h2>
      <div className="space-y-2">
        <p className="text-sm font-bold text-text">{t("Theme")}</p>
        <div role="radiogroup" aria-label={t("Theme")} className="flex gap-2">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <button key={value} type="button" role="radio" aria-checked={current === value} onClick={() => setTheme(value)} className={option(current === value)}>
              <Icon className="size-4" /> {t(label)}
            </button>
          ))}
        </div>
      </div>
      {language && (
        <div className="space-y-2">
          <p className="text-sm font-bold text-text">Language / भाषा</p>
          <div role="radiogroup" aria-label="Language / भाषा" className="flex gap-2">
            {([["en", "English"], ["hi", "हिंदी"]] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={language === value}
                disabled={pending}
                onClick={() => start(async () => { await saveLanguage(value); router.refresh(); })}
                className={option(language === value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
