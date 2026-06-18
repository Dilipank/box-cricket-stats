import Link from "next/link";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getBattingLeaderboard,
  getBowlingLeaderboard,
  getFieldingLeaderboard,
  getMvpLeaderboard,
  getWeekends,
} from "@/lib/queries";
import { bowlingOversLabel } from "@/lib/stats";

export default async function LeaderboardsPage({
  searchParams,
}: {
  searchParams: Promise<{ weekendId?: string }>;
}) {
  const params = await searchParams;
  const weekendId = params.weekendId
    ? Number.parseInt(params.weekendId, 10)
    : undefined;

  const [weekends, batting, bowling, fielding, mvp] = await Promise.all([
    getWeekends(),
    getBattingLeaderboard(weekendId),
    getBowlingLeaderboard(weekendId),
    getFieldingLeaderboard(weekendId),
    getMvpLeaderboard(weekendId),
  ]);

  const activeWeekend = weekends.find((weekend) => weekend.id === weekendId);

  return (
    <PageShell
      title="Leaderboards"
      description={
        activeWeekend
          ? `Stats for ${activeWeekend.label}`
          : "Season standings across all weekends"
      }
    >
      <div className="flex flex-wrap gap-2">
        <Link href="/leaderboards">
          <Badge variant={weekendId ? "outline" : "default"}>All season</Badge>
        </Link>
        {weekends.map((weekend) => (
          <Link
            key={weekend.id}
            href={`/leaderboards?weekendId=${weekend.id}`}
          >
            <Badge
              variant={weekendId === weekend.id ? "default" : "outline"}
            >
              {weekend.label}
            </Badge>
          </Link>
        ))}
      </div>

      <Tabs defaultValue="mvp" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="mvp">MVP</TabsTrigger>
          <TabsTrigger value="batting">Batting</TabsTrigger>
          <TabsTrigger value="bowling">Bowling</TabsTrigger>
          <TabsTrigger value="fielding">Fielding</TabsTrigger>
        </TabsList>

        <TabsContent value="mvp">
          <Card>
            <CardHeader>
              <CardTitle>MVP standings</CardTitle>
            </CardHeader>
            <CardContent>
              <LeaderboardTable
                headers={["Player", "Matches", "Runs", "Wickets", "MVP pts"]}
                rows={mvp.map((row) => [
                  row.name,
                  row.matches,
                  row.runs,
                  row.wickets,
                  row.mvpPoints,
                ])}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="batting">
          <Card>
            <CardHeader>
              <CardTitle>Run scorers</CardTitle>
            </CardHeader>
            <CardContent>
              <LeaderboardTable
                headers={["Player", "Innings", "Runs", "SR", "4s", "6s", "Avg"]}
                rows={batting.map((row) => [
                  row.name,
                  row.innings,
                  row.runs,
                  row.strikeRate,
                  row.fours,
                  row.sixes,
                  row.average,
                ])}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bowling">
          <Card>
            <CardHeader>
              <CardTitle>Wicket takers</CardTitle>
            </CardHeader>
            <CardContent>
              <LeaderboardTable
                headers={["Player", "Overs", "Runs", "Wickets", "Eco", "Avg"]}
                rows={bowling.map((row) => [
                  row.name,
                  bowlingOversLabel(row.overs, row.balls),
                  row.runs,
                  row.wickets,
                  row.economy,
                  row.average,
                ])}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fielding">
          <Card>
            <CardHeader>
              <CardTitle>Fielding impact</CardTitle>
            </CardHeader>
            <CardContent>
              <LeaderboardTable
                headers={[
                  "Player",
                  "Catches",
                  "Run-outs",
                  "Direct hits",
                  "Total",
                ]}
                rows={fielding.map((row) => [
                  row.name,
                  row.catches,
                  row.runOuts,
                  row.directHits,
                  row.total,
                ])}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}

function LeaderboardTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: (string | number)[][];
}) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No data yet. Add scorecards to populate this table.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {headers.map((header) => (
            <TableHead key={header}>{header}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={`${row[0]}-${index}`}>
            {row.map((cell, cellIndex) => (
              <TableCell
                key={`${index}-${cellIndex}`}
                className={cellIndex === 0 ? "font-medium" : undefined}
              >
                {cell}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
