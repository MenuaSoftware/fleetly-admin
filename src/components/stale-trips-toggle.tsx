import Link from "next/link";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Narrows the active trips to the ones open longer than the threshold
 * (fleetly#31). A link, so the filtered view has its own URL a
 * dispatcher can share or reload.
 */
export function StaleTripsToggle({ hours, on }: { hours: number; on: boolean }) {
  return (
    <Link
      href={on ? "/trips?state=active" : `/trips?state=active&openLongerThan=${hours}`}
      aria-pressed={on}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
        on ? "border-warn/40 bg-warn-bg text-warn" : "border-line bg-paper text-ink-2 hover:text-ink",
      )}
    >
      <Clock className="h-4 w-4" />
      Open longer than {hours} h
    </Link>
  );
}
