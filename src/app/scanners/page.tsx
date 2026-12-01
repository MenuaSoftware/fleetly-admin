import { ScanBarcode } from "lucide-react";
import { apiFetch, getMe } from "@/lib/api";
import { renderQrSvg, scannerQrPayload } from "@/lib/qr-payload";
import { ScannerSummary, SubcontractorSummary } from "@/lib/types";
import { EmptyState, PageHeader, PageShell, SectionCard } from "@/components/page-kit";
import { QrCodePanel } from "@/components/qr-code-panel";
import { CreateScannerForm, ScannerStatusToggle } from "@/components/scanner-forms";

/**
 * Scanners (fleetly#17): the handhelds a driver takes along. Each one
 * gets a printable QR the driver app scans at check-in, so the trip
 * records which scanner went with which van. Same ownership rules as
 * vehicles: a dispatcher manages their own company's, a general admin
 * anyone's.
 */
export default async function ScannersPage() {
  const me = await getMe();
  const isGeneralAdmin = me?.role === "general_admin";

  const [scanners, subcontractors] = await Promise.all([
    apiFetch<ScannerSummary[]>("/scanners"),
    isGeneralAdmin ? apiFetch<SubcontractorSummary[]>("/subcontractors") : Promise.resolve([] as SubcontractorSummary[]),
  ]);
  const subcoName = new Map(subcontractors.map((s) => [s.id, s.name]));
  const withQr = await Promise.all(
    scanners.map(async (s) => ({ ...s, svg: await renderQrSvg(scannerQrPayload(s.id)), payload: scannerQrPayload(s.id) })),
  );

  return (
    <PageShell>
      <PageHeader
        eyebrow="Fleet"
        title="Scanners"
        description="Print each code and stick it on the scanner. Drivers scan it when they take a vehicle."
        icon={<ScanBarcode className="h-5 w-5" />}
      />

      <SectionCard title="Add a scanner">
        <CreateScannerForm subcontractors={subcontractors} />
      </SectionCard>

      {withQr.length === 0 ? (
        <EmptyState
          icon={<ScanBarcode className="h-5 w-5" />}
          title="No scanners yet"
          description="Add one above with the label printed on it, then print its code."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {withQr.map((s) => (
            <SectionCard
              key={s.id}
              title={s.label}
              description={isGeneralAdmin ? subcoName.get(s.subcoId) : undefined}
            >
              <div className="flex flex-col gap-4">
                <ScannerStatusToggle scannerId={s.id} status={s.status} />
                <QrCodePanel svg={s.svg} title={s.label} caption="Scan at check-in" payload={s.payload} />
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </PageShell>
  );
}
