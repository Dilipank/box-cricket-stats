import { ScorecardForm } from "@/components/scorecard-form";
import { PageShell } from "@/components/page-shell";
import { getPlayers, getWeekends } from "@/lib/queries";

export default async function ScorecardPage() {
  const [players, weekends] = await Promise.all([getPlayers(), getWeekends()]);

  return (
    <PageShell
      title="Add scorecard"
      description="Mobile-friendly score entry for each box cricket game."
    >
      <ScorecardForm players={players} weekends={weekends} />
    </PageShell>
  );
}
