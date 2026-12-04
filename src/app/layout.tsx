import type { Metadata } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { getMe } from "@/lib/api";
import { AppShell } from "@/components/app-shell";
import { ThemeProvider } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

// One face, like AK Lease (docs/design.md in ../fleetly): Archivo, with
// its width axis. Headings use the wide cut (125), text the normal one;
// figures are tabular everywhere (globals.css), so plates, kilometres
// and times line up without a monospace face. Self-hosted through
// @fontsource, so a build needs no call to Google.

export const metadata: Metadata = {
  title: "Fleetly Admin",
  description: "Fleet check-in and damage register — dispatcher panel.",
};

/**
 * The dashboard shell (sidebar/topbar) is applied here, once, for every
 * signed-in request — not per page.tsx anymore (the old app-header.tsx
 * this replaced was rendered from every single page). Signed-out
 * requests (login, accept-invite) render `children`
 * bare: a dispatcher panel's own nav has nothing to show someone who
 * isn't one yet, and neither of those pages ever rendered it before
 * either. getMe() is React-cache()'d, so a general-admin-gated page's
 * own separate call for its redirect check doesn't cost a second round
 * trip to the real API within the same request.
 */
export default async function RootLayout({ children }: LayoutProps<"/">) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = user ? await getMe() : null;

  return (
    <html
      lang="en"
      className={cn("h-full antialiased font-sans")}
      suppressHydrationWarning
    >
      <body className="h-full">
        <ThemeProvider>
          {user ? (
            <AppShell email={user.email} isGeneralAdmin={me?.role === "general_admin"}>
              {children}
            </AppShell>
          ) : (
            children
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
