"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightLeft, Loader2 } from "lucide-react";
import { transferVehicleAction } from "@/app/vehicles/actions";
import { Button } from "@/components/ui/button";
import { SubcontractorSummary } from "@/lib/types";

/**
 * General admin only (fleetly#28). Asks for the new owner and confirms,
 * saying what moves (the damage register and documents) and what stays
 * (past trips), since that is the part people get wrong.
 */
export function TransferVehicle({
  vehicleId,
  currentSubcoId,
  subcontractors,
}: {
  vehicleId: string;
  currentSubcoId: string;
  subcontractors: SubcontractorSummary[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const options = subcontractors.filter((s) => s.id !== currentSubcoId);

  async function transfer() {
    if (!target) return;
    setBusy(true);
    setError(null);
    const result = await transferVehicleAction(vehicleId, target);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)} disabled={options.length === 0}>
        <ArrowRightLeft />
        Transfer
      </Button>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2 rounded-2xl border border-line bg-wash p-3">
      <p className="text-sm text-ink-2">
        The new owner gets the damage register and the documents. Past trips stay with the company that drove them.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          disabled={busy}
          aria-label="New owner"
          className="min-w-48 min-h-11 rounded-xl border border-line-2 bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        >
          <option value="">Choose the new owner…</option>
          {options.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <Button size="sm" onClick={transfer} disabled={!target || busy}>
          {busy && <Loader2 className="animate-spin" />}
          Transfer vehicle
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)} disabled={busy}>
          Cancel
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
