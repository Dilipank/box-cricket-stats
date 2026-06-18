import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  battingScores,
  bowlingScores,
  fieldingScores,
  matches,
} from "@/db/schema";
import { getMatchById, getMatches } from "@/lib/queries";
import { matchSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const weekendId = searchParams.get("weekendId");
  const data = await getMatches(
    weekendId ? Number.parseInt(weekendId, 10) : undefined,
  );
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = matchSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;

  const result = db.transaction((tx) => {
    const inserted = tx
      .insert(matches)
      .values({
        weekendId: data.weekendId,
        teamA: data.teamA.trim(),
        teamB: data.teamB.trim(),
        oversPerSide: data.oversPerSide,
        winner: data.winner?.trim() || null,
        marginRuns: data.marginRuns ?? null,
        marginWickets: data.marginWickets ?? null,
        notes: data.notes?.trim() || null,
      })
      .returning()
      .all();

    const match = inserted[0];
    if (!match) {
      throw new Error("Failed to create match");
    }

    if (data.batting.length > 0) {
      tx.insert(battingScores).values(
        data.batting.map((line) => ({
          matchId: match.id,
          playerId: line.playerId,
          team: line.team,
          runs: line.runs,
          balls: line.balls,
          fours: line.fours,
          sixes: line.sixes,
          isOut: line.isOut,
          dismissal: line.dismissal || null,
        })),
      );
    }

    if (data.bowling.length > 0) {
      tx.insert(bowlingScores).values(
        data.bowling.map((line) => ({
          matchId: match.id,
          playerId: line.playerId,
          team: line.team,
          overs: line.overs,
          balls: line.balls,
          maidens: line.maidens,
          runs: line.runs,
          wickets: line.wickets,
          wides: line.wides,
          noBalls: line.noBalls,
        })),
      );
    }

    if (data.fielding.length > 0) {
      tx.insert(fieldingScores).values(
        data.fielding.map((line) => ({
          matchId: match.id,
          playerId: line.playerId,
          catches: line.catches,
          runOuts: line.runOuts,
          directHits: line.directHits,
          stumpings: line.stumpings,
        })),
      );
    }

    return match;
  });

  const match = await getMatchById(result.id);
  return NextResponse.json(match, { status: 201 });
}
