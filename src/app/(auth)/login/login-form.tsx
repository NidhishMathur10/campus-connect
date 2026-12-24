"use client";

import { useActionState, useRef } from "react";
import { Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DemoAccount, DemoLogin } from "@/config/demo-accounts";
import { cn } from "@/lib/utils";
import { NO_SIGNUP_MESSAGE } from "@/config/college";
import { signIn, type FormState } from "../actions";

/** `demo` is only passed when SHOW_DEMO_LOGIN is on, so the demo password is never sent otherwise. */
export function LoginForm({ next, demo }: { next?: string; demo: DemoLogin | null }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(signIn, {});
  const formRef = useRef<HTMLFormElement>(null);
  const idRef = useRef<HTMLInputElement>(null);
  const pwRef = useRef<HTMLInputElement>(null);

  function quickLogin(account: DemoAccount) {
    if (!demo || !idRef.current || !pwRef.current) return;
    idRef.current.value = account.loginId;
    pwRef.current.value = demo.password;
    formRef.current?.requestSubmit();
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="eyebrow">Welcome back</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-text sm:text-4xl">Log in</h1>
        <p className="text-sm text-text-muted">
          Students use their roll number. Staff use their staff ID.
        </p>
      </div>

      <form ref={formRef} action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next ?? ""} />
        <div className="space-y-2">
          <Label htmlFor="loginId">Roll number / Staff ID</Label>
          <Input
            ref={idRef}
            id="loginId"
            name="loginId"
            placeholder="e.g. 2616400101"
            autoComplete="username"
            defaultValue={state.values?.loginId}
            key={state.values?.loginId}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            ref={pwRef}
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        {state.error && (
          <p role="alert" className="rounded-2xl bg-danger-bg px-4 py-3 text-sm font-medium text-danger-fg">
            {state.error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <LogIn />}
          {pending ? "Logging in…" : "Log in"}
        </Button>
        <p className="text-center text-sm text-text-muted">{NO_SIGNUP_MESSAGE}</p>
      </form>

      {demo && (
        <section className="rounded-3xl border border-border bg-surface p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <p className="eyebrow">Demo quick login</p>
            <span className="rounded-full bg-surface-accent px-2.5 py-1 text-[11px] font-semibold text-text-muted">
              password: {demo.password}
            </span>
          </div>
          <div className="space-y-4">
            {demo.groups.map((group) => (
              <div key={group.label}>
                <p className="mb-2 text-xs font-bold text-text-muted">{group.label}</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {demo.accounts.filter((a) => (a.loginGroup ? a.loginGroup === group.label : group.roles.includes(a.role))).map((a) => (
                    <button
                      key={a.loginId}
                      type="button"
                      disabled={pending}
                      onClick={() => quickLogin(a)}
                      className={cn(
                        "rounded-2xl border border-border bg-page px-3 py-2 text-left transition-all",
                        "hover:-translate-y-0.5 hover:border-accent-blue hover:bg-surface-accent disabled:opacity-50",
                      )}
                    >
                      <span className="block truncate text-sm font-bold text-text">{a.fullName}</span>
                      <span className="block truncate text-[11px] text-text-muted">{a.caption}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
