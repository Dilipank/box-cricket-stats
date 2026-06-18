"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Player = {
  id: number;
  name: string;
  nickname: string | null;
};

type Weekend = {
  id: number;
  label: string;
  playedOn: string;
};

type BattingLine = {
  playerId: string;
  team: string;
  runs: string;
  balls: string;
  fours: string;
  sixes: string;
  isOut: boolean;
};

type BowlingLine = {
  playerId: string;
  team: string;
  overs: string;
  balls: string;
  runs: string;
  wickets: string;
};

type FieldingLine = {
  playerId: string;
  catches: string;
  runOuts: string;
  directHits: string;
};

const emptyBatting = (): BattingLine => ({
  playerId: "",
  team: "",
  runs: "0",
  balls: "0",
  fours: "0",
  sixes: "0",
  isOut: false,
});

const emptyBowling = (): BowlingLine => ({
  playerId: "",
  team: "",
  overs: "0",
  balls: "0",
  runs: "0",
  wickets: "0",
});

const emptyFielding = (): FieldingLine => ({
  playerId: "",
  catches: "0",
  runOuts: "0",
  directHits: "0",
});

export function ScorecardForm({
  players,
  weekends,
}: {
  players: Player[];
  weekends: Weekend[];
}) {
  const router = useRouter();
  const [weekendId, setWeekendId] = useState(
    weekends[0] ? String(weekends[0].id) : "",
  );
  const [teamA, setTeamA] = useState("Team A");
  const [teamB, setTeamB] = useState("Team B");
  const [oversPerSide, setOversPerSide] = useState("6");
  const [winner, setWinner] = useState("");
  const [marginRuns, setMarginRuns] = useState("");
  const [marginWickets, setMarginWickets] = useState("");
  const [batting, setBatting] = useState<BattingLine[]>([emptyBatting()]);
  const [bowling, setBowling] = useState<BowlingLine[]>([emptyBowling()]);
  const [fielding, setFielding] = useState<FieldingLine[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const teamOptions = useMemo(() => [teamA, teamB], [teamA, teamB]);

  function updateBatting(index: number, patch: Partial<BattingLine>) {
    setBatting((rows) =>
      rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row,
      ),
    );
  }

  function updateBowling(index: number, patch: Partial<BowlingLine>) {
    setBowling((rows) =>
      rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row,
      ),
    );
  }

  function updateFielding(index: number, patch: Partial<FieldingLine>) {
    setFielding((rows) =>
      rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row,
      ),
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      weekendId: Number.parseInt(weekendId, 10),
      teamA,
      teamB,
      oversPerSide: Number.parseInt(oversPerSide, 10),
      winner: winner || undefined,
      marginRuns: marginRuns ? Number.parseInt(marginRuns, 10) : undefined,
      marginWickets: marginWickets
        ? Number.parseInt(marginWickets, 10)
        : undefined,
      batting: batting
        .filter((line) => line.playerId)
        .map((line) => ({
          playerId: Number.parseInt(line.playerId, 10),
          team: line.team,
          runs: Number.parseInt(line.runs, 10) || 0,
          balls: Number.parseInt(line.balls, 10) || 0,
          fours: Number.parseInt(line.fours, 10) || 0,
          sixes: Number.parseInt(line.sixes, 10) || 0,
          isOut: line.isOut,
        })),
      bowling: bowling
        .filter((line) => line.playerId)
        .map((line) => ({
          playerId: Number.parseInt(line.playerId, 10),
          team: line.team,
          overs: Number.parseInt(line.overs, 10) || 0,
          balls: Number.parseInt(line.balls, 10) || 0,
          runs: Number.parseInt(line.runs, 10) || 0,
          wickets: Number.parseInt(line.wickets, 10) || 0,
        })),
      fielding: fielding
        .filter((line) => line.playerId)
        .map((line) => ({
          playerId: Number.parseInt(line.playerId, 10),
          catches: Number.parseInt(line.catches, 10) || 0,
          runOuts: Number.parseInt(line.runOuts, 10) || 0,
          directHits: Number.parseInt(line.directHits, 10) || 0,
        })),
    };

    const response = await fetch("/api/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setLoading(false);

    if (!response.ok) {
      setError("Could not save scorecard. Check required fields.");
      return;
    }

    const match = await response.json();
    router.push(`/matches/${match.id}`);
    router.refresh();
  }

  if (weekends.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          Create a weekend session before adding scorecards.
        </CardContent>
      </Card>
    );
  }

  if (players.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          Add players before entering a scorecard.
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Match details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label>Weekend session</Label>
            <Select
              value={weekendId}
              onValueChange={(value) => value && setWeekendId(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select session" />
              </SelectTrigger>
              <SelectContent>
                {weekends.map((weekend) => (
                  <SelectItem key={weekend.id} value={String(weekend.id)}>
                    {weekend.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="overs">Overs per side</Label>
            <Input
              id="overs"
              type="number"
              min={1}
              max={20}
              value={oversPerSide}
              onChange={(event) => setOversPerSide(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="teamA">Team A</Label>
            <Input
              id="teamA"
              value={teamA}
              onChange={(event) => setTeamA(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="teamB">Team B</Label>
            <Input
              id="teamB"
              value={teamB}
              onChange={(event) => setTeamB(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="winner">Winner</Label>
            <Select
              value={winner}
              onValueChange={(value) => setWinner(value ?? "")}
            >
              <SelectTrigger id="winner">
                <SelectValue placeholder="Optional" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={teamA}>{teamA}</SelectItem>
                <SelectItem value={teamB}>{teamB}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="marginRuns">Win margin (runs)</Label>
            <Input
              id="marginRuns"
              type="number"
              min={0}
              value={marginRuns}
              onChange={(event) => setMarginRuns(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="marginWickets">Win margin (wickets)</Label>
            <Input
              id="marginWickets"
              type="number"
              min={0}
              max={10}
              value={marginWickets}
              onChange={(event) => setMarginWickets(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Batting</CardTitle>
          <Button
            type="button"
            variant="outline"
            onClick={() => setBatting((rows) => [...rows, emptyBatting()])}
          >
            Add batter
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4">
          {batting.map((line, index) => (
            <div
              key={`batting-${index}`}
              className="grid gap-3 rounded-lg border p-4 md:grid-cols-4"
            >
              <div className="grid gap-2 md:col-span-2">
                <Label>Player</Label>
                <Select
                  value={line.playerId}
                  onValueChange={(value) =>
                    value && updateBatting(index, { playerId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select player" />
                  </SelectTrigger>
                  <SelectContent>
                    {players.map((player) => (
                      <SelectItem key={player.id} value={String(player.id)}>
                        {player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Team</Label>
                <Select
                  value={line.team}
                  onValueChange={(value) =>
                    value && updateBatting(index, { team: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teamOptions.map((team) => (
                      <SelectItem key={team} value={team}>
                        {team}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-2">
                  <Label>Runs</Label>
                  <Input
                    type="number"
                    min={0}
                    value={line.runs}
                    onChange={(event) =>
                      updateBatting(index, { runs: event.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Balls</Label>
                  <Input
                    type="number"
                    min={0}
                    value={line.balls}
                    onChange={(event) =>
                      updateBatting(index, { balls: event.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-2">
                  <Label>4s</Label>
                  <Input
                    type="number"
                    min={0}
                    value={line.fours}
                    onChange={(event) =>
                      updateBatting(index, { fours: event.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>6s</Label>
                  <Input
                    type="number"
                    min={0}
                    value={line.sixes}
                    onChange={(event) =>
                      updateBatting(index, { sixes: event.target.value })
                    }
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={line.isOut}
                  onChange={(event) =>
                    updateBatting(index, { isOut: event.target.checked })
                  }
                />
                Out
              </label>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Bowling</CardTitle>
          <Button
            type="button"
            variant="outline"
            onClick={() => setBowling((rows) => [...rows, emptyBowling()])}
          >
            Add bowler
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4">
          {bowling.map((line, index) => (
            <div
              key={`bowling-${index}`}
              className="grid gap-3 rounded-lg border p-4 md:grid-cols-4"
            >
              <div className="grid gap-2 md:col-span-2">
                <Label>Player</Label>
                <Select
                  value={line.playerId}
                  onValueChange={(value) =>
                    value && updateBowling(index, { playerId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select player" />
                  </SelectTrigger>
                  <SelectContent>
                    {players.map((player) => (
                      <SelectItem key={player.id} value={String(player.id)}>
                        {player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Team</Label>
                <Select
                  value={line.team}
                  onValueChange={(value) =>
                    value && updateBowling(index, { team: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teamOptions.map((team) => (
                      <SelectItem key={team} value={team}>
                        {team}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-2">
                  <Label>Overs</Label>
                  <Input
                    type="number"
                    min={0}
                    value={line.overs}
                    onChange={(event) =>
                      updateBowling(index, { overs: event.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Balls</Label>
                  <Input
                    type="number"
                    min={0}
                    max={5}
                    value={line.balls}
                    onChange={(event) =>
                      updateBowling(index, { balls: event.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-2">
                  <Label>Runs</Label>
                  <Input
                    type="number"
                    min={0}
                    value={line.runs}
                    onChange={(event) =>
                      updateBowling(index, { runs: event.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Wickets</Label>
                  <Input
                    type="number"
                    min={0}
                    value={line.wickets}
                    onChange={(event) =>
                      updateBowling(index, { wickets: event.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Fielding (optional)</CardTitle>
          <Button
            type="button"
            variant="outline"
            onClick={() => setFielding((rows) => [...rows, emptyFielding()])}
          >
            Add fielder
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4">
          {fielding.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Add catches and run-outs if you track them.
            </p>
          ) : (
            fielding.map((line, index) => (
              <div
                key={`fielding-${index}`}
                className="grid gap-3 rounded-lg border p-4 md:grid-cols-4"
              >
                <div className="grid gap-2 md:col-span-2">
                  <Label>Player</Label>
                  <Select
                    value={line.playerId}
                    onValueChange={(value) =>
                      value && updateFielding(index, { playerId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select player" />
                    </SelectTrigger>
                    <SelectContent>
                      {players.map((player) => (
                        <SelectItem key={player.id} value={String(player.id)}>
                          {player.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Catches</Label>
                  <Input
                    type="number"
                    min={0}
                    value={line.catches}
                    onChange={(event) =>
                      updateFielding(index, { catches: event.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Run-outs</Label>
                  <Input
                    type="number"
                    min={0}
                    value={line.runOuts}
                    onChange={(event) =>
                      updateFielding(index, { runOuts: event.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Direct hits</Label>
                  <Input
                    type="number"
                    min={0}
                    value={line.directHits}
                    onChange={(event) =>
                      updateFielding(index, { directHits: event.target.value })
                    }
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <Button type="submit" size="lg" disabled={loading}>
        {loading ? "Saving scorecard..." : "Save scorecard"}
      </Button>
    </form>
  );
}
