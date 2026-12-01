"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { transitionDamageAction } from "@/app/trips/[id]/actions";
import { DamagePhotoGallery } from "@/components/damage-photo-gallery";
import { EmptyState, StatusPill, type Tone } from "@/components/page-kit";
import { RelativeTime } from "@/components/relative-time";
import { Button } from "@/components/ui/button";
import { DamageInboxItem } from "@/lib/types";

const VIEW_LABEL: Record<string, string> = { front: "front", left: "left side", right: "right side", rear: "rear" };
const STATUS_TONE: Record<DamageInboxItem["status"], Tone> = {
  reported: "warn",
  accepted: "info",
  dismissed: "neutral",
  repaired: "ok",
};
const STATUS_LABEL: Record<DamageInboxItem["status"], string> = {
  reported: "waiting for a decision",
  accepted: "accepted",
  dismissed: "dismissed",
  repaired: "repaired",
};

/**
 * The inbox list (fleetly#25). Each report shows what a decision needs:
 * what the driver wrote, who they are and which company they drive for,
 * the vehicle, and the photos on demand. Decisions go through the same
 * accept/dismiss/repair endpoints as the vehicle page; a row the caller
 * may only read (the driver's employer during a charter) says so
 * instead of offering buttons that would be refused.
 */
export function DamageInbox({ items: initial }: { items: DamageInboxItem[] }) {
  const [items, setItems] = useState(initial);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function decide(item: DamageInboxItem, action: "accept" | "dismiss" | "repair") {
    setPendingId(item.id);
    setErrors((e) => ({ ...e, [item.id]: "" }));
    const result = await transitionDamageAction(item.vehicleId, item.id, action);
    setPendingId(null);
    if (result.error) {
      setErrors((e) => ({ ...e, [item.id]: result.error! }));
      return;
    }
    setItems((list) =>
      list.map((d) => (d.id === item.id ? { ...d, status: (result.status as DamageInboxItem["status"]) ?? d.status } : d)),
    );
  }

  if (items.length === 0) {
    return <EmptyState title="Nothing here" description="No damage reports with this status. New reports appear here as drivers send them." />;
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((d) => {
        const busy = pendingId === d.id;
        return (
          <li key={d.id} className="rounded-2xl border border-line bg-paper p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-base font-semibold text-ink">
                  <Link href={`/vehicles/${d.vehicleId}`} className="tabular-nums hover:underline">
                    {d.vehiclePlate ?? "Vehicle"}
                  </Link>
                  <span className="font-normal text-ink-2">, {VIEW_LABEL[d.view] ?? d.view}</span>
                </p>
                <p className="mt-0.5 text-sm text-ink-2">
                  {d.reporterName ?? (d.reportedByRole === "driver" ? "A driver" : "A dispatcher")}
                  {d.reporterSubcoName ? `, ${d.reporterSubcoName}` : ""}
                  {d.reportedPhase ? `, ${d.reportedPhase.replaceAll("_", " ")}` : ""}
                  {", "}
                  <RelativeTime iso={d.reportedAt} />
                </p>
              </div>
              <StatusPill tone={STATUS_TONE[d.status]}>{STATUS_LABEL[d.status]}</StatusPill>
            </div>

            <p className={`mt-3 text-sm ${d.note ? "text-ink" : "text-ink-3"}`}>{d.note ?? "No note."}</p>

            {d.confirmedPhotoCount > 0 && (
              <div className="mt-3">
                <DamagePhotoGallery vehicleId={d.vehicleId} damageId={d.id} />
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {d.canManage && d.status === "reported" && (
                <>
                  <Button size="sm" onClick={() => decide(d, "accept")} disabled={busy}>
                    {busy && <Loader2 className="animate-spin" />}
                    Accept
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => decide(d, "dismiss")} disabled={busy}>
                    Dismiss
                  </Button>
                </>
              )}
              {d.canManage && d.status === "accepted" && (
                <Button size="sm" variant="outline" onClick={() => decide(d, "repair")} disabled={busy}>
                  {busy && <Loader2 className="animate-spin" />}
                  Mark repaired
                </Button>
              )}
              {!d.canManage && (
                <span className="text-xs text-ink-3">Read only: the vehicle&rsquo;s owner decides on this report.</span>
              )}
              {d.tripId && (
                <Link href={`/trips/${d.tripId}`} className="ml-auto text-xs text-ink-2 hover:underline">
                  Open the trip
                </Link>
              )}
            </div>
            {errors[d.id] && (
              <p role="alert" className="mt-2 text-xs text-bad">
                {errors[d.id]}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
