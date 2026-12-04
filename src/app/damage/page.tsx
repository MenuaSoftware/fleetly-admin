import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { DamageInboxItem } from "@/lib/types";
import { PageHeader, PageShell } from "@/components/page-kit";
import { DamageInbox } from "@/components/damage-inbox";

const TABS = [
  { status: "reported", label: "To decide" },
  { status: "accepted", label: "Accepted" },
  { status: "dismissed", label: "Dismissed" },
  { status: "repaired", label: "Repaired" },
  { status: "all", label: "All" },
] as const;

/**
 * The damage inbox (fleetly#25): every report this dispatcher may see,
 * across all vehicles, newest first. Opens on what still waits for a
 * decision, which is what "which damage reports need attention"
 * (product-brief.md §18) asks for.
 */
export default async function DamagePage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status: requested } = await searchParams;
  const status = TABS.some((t) => t.status === requested) ? requested! : "reported";
  const items = await apiFetch<DamageInboxItem[]>(`/damage?status=${status}`);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Fleet"
        title="Damage"
        description="Read what the driver reported, look at the photos, then decide."
        icon={<ShieldAlert className="h-5 w-5" />}
      />
      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.status}
            href={t.status === "reported" ? "/damage" : `/damage?status=${t.status}`}
            aria-current={t.status === status ? "page" : undefined}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
              t.status === status ? "border-brand bg-brand-soft text-brand-strong" : "border-line text-ink-2 hover:bg-wash"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <DamageInbox key={status} items={items} />
    </PageShell>
  );
}
