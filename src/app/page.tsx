import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getDashboardSummary, getWeekends } from "@/lib/queries";

export default async function HomePage() {
  const weekends = await getWeekends();
  const latestWeekend = weekends[0];
  const summary = await getDashboardSummary(latestWeekend?.id);
  const seasonSummary = await getDashboardSummary();

  return (
    <PageShell
      title="Dashboard"
      description="Track weekend sessions, scorecards, and player stats for your box cricket league."
    >
      <div className="flex flex-wrap gap-3">
        <Link href="/scorecard" className={cn(buttonVariants())}>
          Add scorecard
        </Link>
        <Link
          href="/players"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Manage players
        </Link>
        <Link
          href="/leaderboards"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          View leaderboards
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Players</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">
            {seasonSummary.playerCount}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Matches logged</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">
            {seasonSummary.matchCount}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Latest session</CardTitle>
          </CardHeader>
          <CardContent>
            {latestWeekend ? (
              <div className="space-y-1">
                <p className="font-medium">{latestWeekend.label}</p>
                <p className="text-sm text-muted-foreground">
                  {summary.matchCount} matches
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No sessions yet</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Season MVP</CardTitle>
          </CardHeader>
          <CardContent>
            {seasonSummary.mvp ? (
              <div className="space-y-1">
                <p className="font-medium">{seasonSummary.mvp.name}</p>
                <Badge variant="secondary">
                  {seasonSummary.mvp.mvpPoints} MVP pts
                </Badge>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No stats yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Top run scorer</CardTitle>
          </CardHeader>
          <CardContent>
            {seasonSummary.topScorer ? (
              <div>
                <p className="text-xl font-semibold">
                  {seasonSummary.topScorer.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {seasonSummary.topScorer.runs} runs · SR{" "}
                  {seasonSummary.topScorer.strikeRate}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Add a scorecard to populate batting stats.
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Top wicket taker</CardTitle>
          </CardHeader>
          <CardContent>
            {seasonSummary.topBowler ? (
              <div>
                <p className="text-xl font-semibold">
                  {seasonSummary.topBowler.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {seasonSummary.topBowler.wickets} wickets · Eco{" "}
                  {seasonSummary.topBowler.economy}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Add bowling figures to see leaders.
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Getting started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>1. Add your regular players.</p>
            <p>2. Create a weekend session for each match day.</p>
            <p>3. Enter scorecards after each of the 8 games.</p>
            <p>4. Check leaderboards for MVP, SR, economy, and more.</p>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
