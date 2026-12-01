import { AlertTriangle } from "lucide-react";

/**
 * The driver confirmed this reading past the app's plausibility warning
 * (fleetly#19): lower than the vehicle's last reading, or a jump past the
 * configured threshold. Not an error, a reason to look twice.
 */
export function OdometerOverrideBadge({ which }: { which?: "start" | "end" }) {
  const label = which ? `Driver confirmed the ${which} reading past a warning` : "Driver confirmed an odometer reading past a warning";
  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex items-center gap-1 rounded-full bg-warn-bg px-2 py-0.5 text-xs font-medium text-warn"
    >
      <AlertTriangle className="h-3 w-3" aria-hidden />
      Override
    </span>
  );
}
