import Link from "next/link";
import { AddPlayerForm } from "@/components/add-player-form";
import { AddWeekendForm } from "@/components/add-weekend-form";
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
import { getPlayers, getWeekends } from "@/lib/queries";

export default async function PlayersPage() {
  const [players, weekends] = await Promise.all([getPlayers(), getWeekends()]);

  return (
    <PageShell
      title="Players"
      description="Manage your squad of weekend warriors."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle>Squad ({players.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {players.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No players yet. Add your first player to get started.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Nickname</TableHead>
                    <TableHead className="text-right">Profile</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {players.map((player) => (
                    <TableRow key={player.id}>
                      <TableCell className="font-medium">{player.name}</TableCell>
                      <TableCell>
                        {player.nickname ? (
                          <Badge variant="secondary">{player.nickname}</Badge>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          href={`/players/${player.id}`}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          View stats
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <AddPlayerForm />
          <AddWeekendForm />
          {weekends.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Sessions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {weekends.map((weekend) => (
                  <div key={weekend.id} className="flex justify-between gap-2">
                    <span>{weekend.label}</span>
                    <span className="text-muted-foreground">
                      {weekend.playedOn}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </PageShell>
  );
}
