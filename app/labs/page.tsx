import { SiteShell } from "@/components/site-shell";
import { getLabs } from "@/lib/content";
import { LabsPageClient } from "@/components/labs/labs-page-client";

export default async function LabsPage() {
  const labs = await getLabs();

  return (
    <SiteShell routeKey="labs" hideFooter>
      <LabsPageClient labs={labs} initialCourses={[]} />
    </SiteShell>
  );
}

