import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getPlayerProfile } from "@/lib/queries";
import { bowlingOversLabel } from "@/lib/stats";

export default async function PlayerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getPlayerProfile(Number.parseInt(id, 10));

  if (!profile) {
    notFound();
  }

  const { player, batting, bowling, fielding, mvp, recentMatches } = profile;

  return (
    <PageShell
      title={player.name}
      description={
        player.nickname
          ? `Known as ${player.nickname} around the box`
          : "Player profile and season stats"
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Runs</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {batting?.runs ?? 0}
            <p className="mt-1 text-sm font-normal text-muted-foreground">
              SR {batting?.strikeRate ?? 0} · Avg {batting?.average ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Wickets</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {bowling?.wickets ?? 0}
            <p className="mt-1 text-sm font-normal text-muted-foreground">
              Eco {bowling?.economy ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Fielding</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {fielding?.total ?? 0}
            <p className="mt-1 text-sm font-normal text-muted-foreground">
              {fielding?.catches ?? 0} catches · {fielding?.runOuts ?? 0} run-outs
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">MVP points</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {mvp?.mvpPoints ?? 0}
            {mvp ? (
              <Badge className="ml-2" variant="secondary">
                {mvp.matches} innings
              </Badge>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent matches</CardTitle>
        </CardHeader>
        <CardContent>
          {recentMatches.length === 0 ? (
            <p className="text-sm text-muted-foreground">No matches yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Match</TableHead>
                  <TableHead>Session</TableHead>
                  <TableHead>Runs</TableHead>
                  <TableHead>Wickets</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentMatches.map((match) => (
                  <TableRow key={`${match.matchId}-${match.playedAt}`}>
                    <TableCell>
                      <Link
                        href={`/matches/${match.matchId}`}
                        className="font-medium hover:underline"
                      >
                        {match.teamA} vs {match.teamB}
                      </Link>
                    </TableCell>
                    <TableCell>{match.weekendLabel}</TableCell>
                    <TableCell>
                      {match.runs} ({match.balls})
                    </TableCell>
                    <TableCell>{match.wickets ?? 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {bowling ? (
        <p className="text-sm text-muted-foreground">
          Bowling: {bowlingOversLabel(bowling.overs, bowling.balls)} overs ·{" "}
          {bowling.maidens} maidens
        </p>
      ) : null}
    </PageShell>
  );
}
