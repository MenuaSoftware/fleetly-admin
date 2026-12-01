"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { eraseDriverAction } from "@/app/drivers/actions";
import { Button } from "@/components/ui/button";

/**
 * GDPR erasure of one driver (fleetly#39), general admin only. Asks for
 * the driver's name to be typed, because it cannot be undone, and says
 * exactly what goes and what stays.
 */
export function EraseDriver({ driverId, name }: { driverId: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function erase() {
    setBusy(true);
    setError(null);
    const result = await eraseDriverAction(driverId);
    // On success the action redirects to /drivers; only errors come back.
    setBusy(false);
    if (result?.error) setError(result.error);
  }

  if (!open) {
    return (
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
        <Trash2 />
        Erase personal data
      </Button>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2 rounded-2xl border border-bad/30 bg-bad-bg p-3">
      <p className="text-sm text-ink">
        This deletes {name}&rsquo;s name, documents and sign-in, and revokes their badge and phone. Trips, damage reports
        and the history stay, without a name. It cannot be undone.
      </p>
      <label className="flex flex-col gap-1 text-xs text-ink-2">
        Type the driver&rsquo;s name to confirm
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          disabled={busy}
          className="min-h-11 rounded-xl border border-line-2 bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-bad focus:outline-none"
        />
      </label>
      <div className="flex gap-2">
        <Button size="sm" variant="destructive" onClick={erase} disabled={busy || typed.trim() !== name}>
          {busy && <Loader2 className="animate-spin" />}
          Erase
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
