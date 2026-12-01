"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { confirmDamagePhotoAction, createDamagePhotoIntentAction, reportDamageAction } from "@/app/vehicles/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const VIEWS = [
  { value: "front", label: "Front" },
  { value: "left", label: "Left side" },
  { value: "right", label: "Right side" },
  { value: "rear", label: "Rear" },
] as const;
type View = (typeof VIEWS)[number]["value"];

async function sha256Hex(file: File): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * A dispatcher reports damage on one of their own vehicles (fleetly#27),
 * for instance after an inspection at the depot, with no trip involved.
 * Same data a driver sends: which side, where on that side (a point on
 * the outline, 0..1 in each direction, exactly what the app stores), a
 * note and optionally a photo. The API only accepts it for a vehicle
 * the dispatcher's company owns, and says so otherwise.
 */
export function ReportDamageDialog({ vehicleId, plate }: { vehicleId: string; plate: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("front");
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const keyRef = useRef<string | null>(null);

  function reset() {
    setView("front");
    setPoint(null);
    setNote("");
    setError(null);
    keyRef.current = null;
    if (fileRef.current) fileRef.current.value = "";
  }

  function placePoint(event: React.MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    setPoint({
      x: Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)),
      y: Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)),
    });
  }

  async function submit() {
    if (!point) {
      setError("Click where the damage is on the outline.");
      return;
    }
    setError(null);
    keyRef.current ??= crypto.randomUUID();
    setBusy("Reporting…");
    const report = await reportDamageAction(vehicleId, {
      view,
      positionX: point.x,
      positionY: point.y,
      note,
      idempotencyKey: keyRef.current,
    });
    if (report.error || !report.damageId) {
      setBusy(null);
      setError(report.error ?? "Could not report this damage.");
      return;
    }

    const file = fileRef.current?.files?.[0];
    if (file) {
      setBusy("Uploading the photo…");
      const intent = await createDamagePhotoIntentAction(vehicleId, report.damageId, {
        mimeType: file.type || "image/jpeg",
        byteSize: file.size,
        checksum: await sha256Hex(file),
        originalFilename: file.name,
        capturedAt: new Date(file.lastModified || Date.now()).toISOString(),
      });
      const uploaded =
        intent.intent &&
        (await fetch(intent.intent.uploadUrl, { method: "PUT", headers: { "content-type": file.type }, body: file })).ok;
      const confirmed = uploaded ? await confirmDamagePhotoAction(vehicleId, report.damageId, intent.intent!.photoId) : null;
      if (!uploaded || confirmed?.error) {
        // The report itself exists; say the photo is what failed.
        setBusy(null);
        setError(`The damage is reported, but the photo did not upload. ${intent.error ?? confirmed?.error ?? ""} Add it from the damage inbox.`);
        router.refresh();
        return;
      }
    }

    setBusy(null);
    setOpen(false);
    reset();
    router.refresh();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Plus />
          Report damage
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report damage on <span className="tabular-nums">{plate}</span></DialogTitle>
          <DialogDescription>Pick the side, click where the damage is, and describe it.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Side of the vehicle">
          {VIEWS.map((v) => (
            <button
              key={v.value}
              type="button"
              role="radio"
              aria-checked={view === v.value}
              onClick={() => {
                setView(v.value);
                setPoint(null);
              }}
              className={`min-h-10 rounded-full border px-3.5 text-sm ${
                view === v.value ? "border-brand bg-brand-soft text-brand-strong" : "border-line text-ink-2 hover:bg-wash"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={placePoint}
          aria-label={`${VIEWS.find((v) => v.value === view)!.label} of the vehicle: click where the damage is`}
          className="relative aspect-[2/1] w-full rounded-2xl border-2 border-dashed border-line-2 bg-wash"
        >
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-ink-3">
            {VIEWS.find((v) => v.value === view)!.label}
          </span>
          {point && (
            <span
              aria-hidden
              className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper bg-brand"
              style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
            />
          )}
        </button>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-2">
          What is it?
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="min-h-11 rounded-xl border border-line-2 bg-paper px-3.5 py-2.5 text-sm font-normal text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            placeholder="Dent in the sliding door, about 10 cm"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-2">
          Photo (optional)
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="text-sm font-normal" />
        </label>

        {error && (
          <p role="alert" className="text-sm text-bad">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={!!busy}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!!busy}>
            {busy ? (
              <>
                <Loader2 className="animate-spin" />
                {busy}
              </>
            ) : (
              "Report damage"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
