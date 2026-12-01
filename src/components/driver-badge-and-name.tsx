"use client";

import { useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { renameDriverAction, revokeBadgeAction } from "@/app/drivers/actions";
import { Button } from "@/components/ui/button";

/**
 * "Revoke badge" (fleetly#26): voids a lost badge at once, before a new
 * one is printed. Asks once, because the driver cannot start a trip
 * until they get a new badge.
 */
export function RevokeBadgeButton({ driverId }: { driverId: string }) {
  const [state, setState] = useState<"idle" | "confirm" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function revoke() {
    setState("busy");
    setError(null);
    const result = await revokeBadgeAction(driverId);
    if (result.error) {
      setError(result.error);
      setState("idle");
      return;
    }
    setState("done");
  }

  if (state === "done") return <span className="text-xs text-ink-3">Badge revoked. Issue a new one when it is ready.</span>;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {state === "confirm" ? (
        <>
          <span className="text-xs text-ink-2">The driver cannot start a trip until they get a new badge.</span>
          <Button size="sm" variant="destructive" onClick={revoke}>
            Revoke now
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setState("idle")}>
            Cancel
          </Button>
        </>
      ) : (
        <Button size="sm" variant="outline" onClick={() => setState("confirm")} disabled={state === "busy"}>
          {state === "busy" && <Loader2 className="animate-spin" />}
          Revoke badge
        </Button>
      )}
      {error && <span className="w-full text-xs text-bad">{error}</span>}
    </div>
  );
}

/** Correct a misspelt name in place (fleetly#26). */
export function EditDriverName({ driverId, firstName, lastName }: { driverId: string; firstName: string; lastName: string }) {
  const [open, setOpen] = useState(false);
  const [first, setFirst] = useState(firstName);
  const [last, setLast] = useState(lastName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!first.trim() || !last.trim()) {
      setError("Both names are needed.");
      return;
    }
    setBusy(true);
    setError(null);
    const result = await renameDriverAction(driverId, first, last);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
  }

  if (!open) {
    return (
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
        <Pencil />
        Edit name
      </Button>
    );
  }

  const field =
    "min-h-11 rounded-xl border border-line-2 bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
  return (
    <div className="flex w-full flex-wrap items-end gap-2">
      <label className="flex flex-col gap-1 text-xs text-ink-2">
        First name
        <input className={field} value={first} onChange={(e) => setFirst(e.target.value)} disabled={busy} />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-2">
        Last name
        <input className={field} value={last} onChange={(e) => setLast(e.target.value)} disabled={busy} />
      </label>
      <Button size="sm" onClick={save} disabled={busy}>
        {busy && <Loader2 className="animate-spin" />}
        Save
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setOpen(false)} disabled={busy}>
        Cancel
      </Button>
      {error && <span className="w-full text-xs text-bad">{error}</span>}
    </div>
  );
}
