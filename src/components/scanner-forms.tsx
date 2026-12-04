"use client";

import { useActionState, useState } from "react";
import { CircleCheck, Loader2, Plus, Archive } from "lucide-react";
import { createScannerAction, CreateScannerState, setScannerStatusAction } from "@/app/scanners/actions";
import { StatusPill } from "@/components/page-kit";
import { Button } from "@/components/ui/button";
import { SubcontractorSummary } from "@/lib/types";

const initial: CreateScannerState = { error: null };

/** Add a scanner by the label printed on it. A general admin also picks whose it is. */
export function CreateScannerForm({ subcontractors }: { subcontractors: SubcontractorSummary[] }) {
  const [state, formAction, isPending] = useActionState(createScannerAction, initial);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3" noValidate>
      <div className="min-w-48 flex-1">
        <label htmlFor="label" className="mb-1.5 block text-sm font-medium text-ink-2">
          Label on the scanner
        </label>
        <input
          id="label"
          name="label"
          type="text"
          required
          maxLength={64}
          disabled={isPending}
          placeholder="SC-01"
          className="w-full min-h-11 rounded-xl border border-line-2 bg-paper px-3.5 py-2.5 text-sm text-ink tabular-nums placeholder:text-ink-3 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-wash"
        />
      </div>
      {subcontractors.length > 0 && (
        <div className="min-w-48 flex-1">
          <label htmlFor="subcoId" className="mb-1.5 block text-sm font-medium text-ink-2">
            Subcontractor
          </label>
          <select
            id="subcoId"
            name="subcoId"
            required
            defaultValue=""
            disabled={isPending}
            className="w-full min-h-11 rounded-xl border border-line-2 bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          >
            <option value="" disabled>
              Choose…
            </option>
            {subcontractors.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <Button type="submit" disabled={isPending}>
        {isPending ? <Loader2 className="animate-spin" /> : <Plus />}
        Add scanner
      </Button>
      {state.error && (
        <p role="alert" className="w-full text-sm text-bad">
          {state.error}
        </p>
      )}
      {state.created && !state.error && <p className="w-full text-sm text-ok">{state.created} added.</p>}
    </form>
  );
}

export function ScannerStatusToggle({ scannerId, status: initialStatus }: { scannerId: string; status: "active" | "retired" }) {
  const [status, setStatus] = useState(initialStatus);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const active = status === "active";

  async function toggle() {
    const next = active ? "retired" : "active";
    setIsPending(true);
    setError(null);
    const result = await setScannerStatusAction(scannerId, next);
    setIsPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setStatus(next);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusPill tone={active ? "ok" : "neutral"}>{active ? "in use" : "retired"}</StatusPill>
      <Button type="button" variant="outline" size="sm" onClick={toggle} disabled={isPending}>
        {isPending ? <Loader2 className="animate-spin" /> : active ? <Archive /> : <CircleCheck />}
        {active ? "Retire" : "Put back in use"}
      </Button>
      {error && <span className="w-full text-xs text-bad">{error}</span>}
    </div>
  );
}
