import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getMatches } from "@/lib/queries";

export default async function MatchesPage() {
  const matches = await getMatches();

  return (
    <PageShell
      title="Matches"
      description="All logged games across your weekend sessions."
    >
      {matches.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            No matches yet.{" "}
            <Link href="/scorecard" className="font-medium text-primary hover:underline">
              Add your first scorecard
            </Link>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {matches.map((match) => (
            <Card key={match.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>
                    {match.teamA} vs {match.teamB}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {match.weekendLabel} · {match.playedOn}
                  </p>
                </div>
                {match.winner ? (
                  <Badge>{match.winner} won</Badge>
                ) : (
                  <Badge variant="outline">Result pending</Badge>
                )}
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span>{match.oversPerSide} overs per side</span>
                {match.marginRuns ? (
                  <span>Margin: {match.marginRuns} runs</span>
                ) : null}
                {match.marginWickets ? (
                  <span>Margin: {match.marginWickets} wickets</span>
                ) : null}
                <Link
                  href={`/matches/${match.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  View scorecard
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </PageShell>
  );
}
