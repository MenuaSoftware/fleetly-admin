"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "loading" | "error";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setErrorMessage(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setStatus("error");
      // Supabase's own message ("Invalid login credentials") is
      // already the driver-facing text this codebase's own docs ask
      // for — passed through, not replaced with something generic.
      setErrorMessage(error.message);
      return;
    }

    // An account with two-step verification set up (fleetly#35) signs in
    // at aal1; the code moves the session to aal2, which the API checks.
    const { data: aal } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const factor = factors?.totp.find((f) => f.status === "verified");
      if (factor) {
        setMfaFactorId(factor.id);
        setStatus("idle");
        return;
      }
    }
    goOn();
  }

  function goOn() {
    const next = searchParams.get("next");
    router.push(next && next.startsWith("/") ? next : "/");
    router.refresh();
  }

  async function handleCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mfaFactorId) return;
    setStatus("loading");
    setErrorMessage(null);
    const code = String(
      new FormData(event.currentTarget).get("code") ?? "",
    ).trim();
    const { error } = await createClient().auth.mfa.challengeAndVerify({
      factorId: mfaFactorId,
      code,
    });
    if (error) {
      setStatus("error");
      setErrorMessage(
        "That code did not work. Try the newest code from your app.",
      );
      return;
    }
    goOn();
  }

  return (
    <main className="grid min-h-screen bg-wash lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/*
        The dark block carries what the panel is for, in real words; no
        decoration (docs/design.md). Hidden on a phone, where the form
        is the whole job.
      */}
      <section className="hidden flex-col justify-between bg-night p-12 text-on-night lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-display font-medium text-base text-brand-ink">
            F
          </span>
          <span className="font-display font-medium text-xl">Fleetly</span>
        </div>
        <div className="max-w-md">
          <h2 className="font-display font-medium text-4xl leading-tight text-on-night">
            Every trip, every scratch, on record.
          </h2>
          <p className="mt-4 text-base text-on-night-2">
            Drivers check in with their badge and the vehicle&rsquo;s QR code.
            You see who drives what, the damage register of every van, and what
            still needs your attention.
          </p>
        </div>
        <p className="text-sm text-on-night-2">Dispatcher and admin panel</p>
      </section>

      <div className="flex items-center justify-center px-4 py-10">
        <div className="relative w-full max-w-sm animate-slide-up">
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-display font-medium text-base text-brand-ink">
              F
            </span>
            <span className="font-display font-medium text-2xl text-ink">
              Fleetly
            </span>
          </div>

          {mfaFactorId ? (
            <form
              onSubmit={handleCode}
              className="rounded-2xl border border-line bg-paper p-8 shadow-sm"
              noValidate
            >
              <h1 className="mb-1 font-display font-medium text-xl text-ink">
                Enter your code
              </h1>
              <p className="mb-6 text-sm text-ink-3">
                From the authenticator app on your phone.
              </p>
              <input
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                aria-label="6-digit code"
                className="mb-4 w-full min-h-11 rounded-xl border border-line-2 bg-paper px-3.5 py-2.5 text-center text-lg tabular-nums tracking-widest text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
              {errorMessage && (
                <p role="alert" className="mb-4 text-sm text-bad">
                  {errorMessage}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "loading"}
                className="min-h-11 w-full rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-brand-ink disabled:opacity-60"
              >
                {status === "loading" ? "Checking…" : "Continue"}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-line bg-paper p-8 shadow-sm"
              noValidate
            >
              <h1 className="mb-1 font-display font-medium text-xl text-ink">
                Sign in
              </h1>
              <p className="mb-6 text-sm text-ink-3">
                Dispatcher and admin access.
              </p>

              <div className="mb-4">
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-ink-2"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={status === "loading"}
                  className="w-full min-h-11 rounded-xl border border-line-2 bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-wash disabled:text-ink-3"
                  placeholder="you@subcontractor.com"
                />
              </div>

              <div className="mb-6">
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-ink-2"
                >
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  disabled={status === "loading"}
                  className="w-full min-h-11 rounded-xl border border-line-2 bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-wash disabled:text-ink-3"
                  placeholder="••••••••"
                />
              </div>

              {status === "error" && errorMessage && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-bad/20 bg-bad-bg px-3.5 py-2.5 text-sm text-bad"
                >
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="min-h-11 flex w-full items-center justify-center rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-brand-ink transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
              >
                {status === "loading" ? (
                  <>
                    <svg
                      className="mr-2 h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                    Signing in…
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
