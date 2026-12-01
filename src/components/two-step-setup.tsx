"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { SectionCard } from "@/components/page-kit";
import { Button } from "@/components/ui/button";

type State =
  | { kind: "loading" }
  | { kind: "active" }
  | { kind: "needs-code"; factorId: string }
  | { kind: "none" }
  | { kind: "enrolling"; factorId: string; qr: string; secret: string };

/**
 * Set up a TOTP factor (scan, then confirm with a code), or, when one is
 * set up but this session has not used it yet, enter the code. Either
 * way the session ends at aal2, which is what the API checks.
 */
export function TwoStepSetup() {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const [{ data: aal }, { data: factors }] = await Promise.all([
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
        supabase.auth.mfa.listFactors(),
      ]);
      const verified = factors?.totp.find((f) => f.status === "verified");
      if (aal?.currentLevel === "aal2") setState({ kind: "active" });
      else if (verified) setState({ kind: "needs-code", factorId: verified.id });
      else setState({ kind: "none" });
    })();
  }, []);

  async function startEnrolment() {
    setBusy(true);
    setError(null);
    const supabase = createClient();
    // An abandoned, never-verified factor would block a new one with the same name.
    const { data: existing } = await supabase.auth.mfa.listFactors();
    for (const f of existing?.all ?? []) {
      if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
    }
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Fleetly" });
    setBusy(false);
    if (enrollError || !data) {
      setError(enrollError?.message ?? "Could not start the set-up.");
      return;
    }
    setState({ kind: "enrolling", factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function verify(factorId: string) {
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code from your app.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: verifyError } = await createClient().auth.mfa.challengeAndVerify({ factorId, code: code.trim() });
    setBusy(false);
    if (verifyError) {
      setError("That code did not work. Check the time on your phone and try the newest code.");
      return;
    }
    setCode("");
    setState({ kind: "active" });
    router.refresh();
  }

  const codeInput = (factorId: string) => (
    <div className="flex flex-wrap items-end gap-2">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-2">
        6-digit code
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className="w-36 min-h-11 rounded-xl border border-line-2 bg-paper px-3.5 py-2.5 text-lg tabular-nums tracking-widest text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </label>
      <Button onClick={() => verify(factorId)} disabled={busy}>
        {busy && <Loader2 className="animate-spin" />}
        Confirm
      </Button>
    </div>
  );

  return (
    <SectionCard>
      {state.kind === "loading" && <Loader2 className="animate-spin text-ink-3" />}
      {state.kind === "active" && (
        <p className="flex items-center gap-2 text-sm text-ok">
          <ShieldCheck className="h-4 w-4" />
          Two-step verification is on for this account and this session.
        </p>
      )}
      {state.kind === "none" && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink-2">
            You will need an authenticator app on your phone, such as Google Authenticator, Microsoft Authenticator or 1Password.
          </p>
          <div>
            <Button onClick={startEnrolment} disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              Set up two-step verification
            </Button>
          </div>
        </div>
      )}
      {state.kind === "enrolling" && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-ink-2">Scan this code with your authenticator app, then enter the code it shows.</p>
          {/* An SVG data URL straight from Supabase Auth; rendered as an image, never as markup. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={state.qr} alt="QR code for your authenticator app" width={180} height={180} className="rounded-xl bg-white p-2" />
          <p className="text-xs text-ink-3">
            Cannot scan? Enter this key in the app: <span className="break-all tabular-nums text-ink-2">{state.secret}</span>
          </p>
          {codeInput(state.factorId)}
        </div>
      )}
      {state.kind === "needs-code" && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink-2">Enter the code from your authenticator app to continue.</p>
          {codeInput(state.factorId)}
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-bad">
          {error}
        </p>
      )}
    </SectionCard>
  );
}
