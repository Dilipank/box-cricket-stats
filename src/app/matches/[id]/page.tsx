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
import { getMatchById } from "@/lib/queries";
import { bowlingOversLabel, economy, strikeRate } from "@/lib/stats";

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const match = await getMatchById(Number.parseInt(id, 10));

  if (!match) {
    notFound();
  }

  return (
    <PageShell
      title={`${match.teamA} vs ${match.teamB}`}
      description={`${match.weekendLabel} · ${match.playedOn}`}
    >
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary">{match.oversPerSide} overs</Badge>
        {match.winner ? <Badge>{match.winner} won</Badge> : null}
        {match.marginRuns ? (
          <Badge variant="outline">{match.marginRuns} runs</Badge>
        ) : null}
        {match.marginWickets ? (
          <Badge variant="outline">{match.marginWickets} wickets</Badge>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Batting</CardTitle>
          </CardHeader>
          <CardContent>
            {match.batting.length === 0 ? (
              <p className="text-sm text-muted-foreground">No batting data.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Player</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>SR</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {match.batting.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell>
                        <div className="font-medium">{line.playerName}</div>
                        <div className="text-xs text-muted-foreground">
                          {line.team}
                          {line.isOut ? "" : " · not out"}
                        </div>
                      </TableCell>
                      <TableCell>
                        {line.runs} ({line.balls})
                      </TableCell>
                      <TableCell>
                        {strikeRate(line.runs, line.balls)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bowling</CardTitle>
          </CardHeader>
          <CardContent>
            {match.bowling.length === 0 ? (
              <p className="text-sm text-muted-foreground">No bowling data.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Player</TableHead>
                    <TableHead>Figures</TableHead>
                    <TableHead>Eco</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {match.bowling.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell>
                        <div className="font-medium">{line.playerName}</div>
                        <div className="text-xs text-muted-foreground">
                          {line.team}
                        </div>
                      </TableCell>
                      <TableCell>
                        {bowlingOversLabel(line.overs, line.balls)} - {line.runs}{" "}
                        - {line.wickets}
                      </TableCell>
                      <TableCell>
                        {economy(line.runs, line.overs, line.balls)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {match.fielding.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Fielding</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Player</TableHead>
                  <TableHead>Catches</TableHead>
                  <TableHead>Run-outs</TableHead>
                  <TableHead>Direct hits</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {match.fielding.map((line) => (
                  <TableRow key={line.id}>
                    <TableCell className="font-medium">
                      {line.playerName}
                    </TableCell>
                    <TableCell>{line.catches}</TableCell>
                    <TableCell>{line.runOuts}</TableCell>
                    <TableCell>{line.directHits}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      {match.notes ? (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {match.notes}
          </CardContent>
        </Card>
      ) : null}
    </PageShell>
  );
}
