import { ShieldCheck } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-kit";
import { TwoStepSetup } from "@/components/two-step-setup";

/**
 * Two-step verification (fleetly#35). Required for general admins once
 * the API's REQUIRE_GENERAL_ADMIN_MFA switch is on; any staff member may
 * set it up. Talks to Supabase Auth directly from the browser (that is
 * where factors live); no Fleetly API call, so this page keeps working
 * for an admin the API is refusing until they finish here.
 */
export default function SecurityPage() {
  return (
    <PageShell width="medium">
      <PageHeader
        eyebrow="Account"
        title="Two-step verification"
        description="A code from an authenticator app on your phone, on top of your password."
        icon={<ShieldCheck className="h-5 w-5" />}
      />
      <TwoStepSetup />
    </PageShell>
  );
}
