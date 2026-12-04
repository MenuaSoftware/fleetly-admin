import { History } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { SectionCard } from "@/components/page-kit";
import { RelativeTime } from "@/components/relative-time";

interface AuditEventSummary {
  id: string;
  occurredAt: string;
  action: string;
  actorRole: string;
  reasonCode: string | null;
  reasonNote: string | null;
  metadata: Record<string, unknown>;
}

const ROLE: Record<string, string> = { driver: "driver", dispatcher: "dispatcher", general_admin: "general admin" };

/** "trip.force_closed" -> "Trip force closed". Unknown actions still read sensibly. */
function describe(action: string): string {
  const text = action.replace(".", " ").replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * The audit trail of one entity (fleetly#29): who did what, when, and
 * why where a reason was given. Server component: fetched with the page,
 * no client JavaScript. Shows nothing extra if the API refuses (an older
 * API without the endpoint, or no access), rather than breaking the page.
 */
export async function AuditHistory({ entityType, entityId }: { entityType: string; entityId: string }) {
  const events = await apiFetch<AuditEventSummary[]>(
    `/audit-events?entityType=${encodeURIComponent(entityType)}&entityId=${encodeURIComponent(entityId)}&limit=50`,
  ).catch(() => null);
  if (!events) return null;

  return (
    <SectionCard title="History" description="Every recorded action, newest first" icon={<History className="h-4 w-4" />} flush>
      {events.length === 0 ? (
        <p className="px-4 py-6 text-sm text-ink-3">Nothing recorded yet.</p>
      ) : (
        <ol>
          {events.map((e, i) => (
            <li key={e.id} className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 ${i > 0 ? "border-t border-line" : ""}`}>
              <div className="min-w-0">
                <p className="text-sm text-ink">{describe(e.action)}</p>
                <p className="text-xs text-ink-3">
                  by a {ROLE[e.actorRole] ?? e.actorRole}
                  {e.reasonCode ? `, reason: ${e.reasonCode.replaceAll("_", " ")}` : ""}
                </p>
                {e.reasonNote && <p className="mt-1 text-sm text-ink-2">{e.reasonNote}</p>}
              </div>
              <RelativeTime iso={e.occurredAt} className="text-xs text-ink-3" />
            </li>
          ))}
        </ol>
      )}
    </SectionCard>
  );
}
