import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  battingScores,
  bowlingScores,
  fieldingScores,
  matches,
  players,
  weekends,
} from "@/db/schema";
import {
  type BattingLeader,
  type BowlingLeader,
  type FieldingLeader,
  type MvpLeader,
  economy,
  mvpPoints,
  strikeRate,
} from "@/lib/stats";

export async function getPlayers() {
  return db.select().from(players).orderBy(players.name);
}

export async function getWeekends() {
  return db.select().from(weekends).orderBy(desc(weekends.playedOn));
}

export async function getMatches(weekendId?: number) {
  const query = db
    .select({
      id: matches.id,
      weekendId: matches.weekendId,
      teamA: matches.teamA,
      teamB: matches.teamB,
      oversPerSide: matches.oversPerSide,
      winner: matches.winner,
      marginRuns: matches.marginRuns,
      marginWickets: matches.marginWickets,
      notes: matches.notes,
      playedAt: matches.playedAt,
      weekendLabel: weekends.label,
      playedOn: weekends.playedOn,
    })
    .from(matches)
    .innerJoin(weekends, eq(matches.weekendId, weekends.id))
    .orderBy(desc(matches.playedAt));

  if (weekendId) {
    return query.where(eq(matches.weekendId, weekendId));
  }

  return query;
}

export async function getMatchById(id: number) {
  const [match] = await db
    .select({
      id: matches.id,
      weekendId: matches.weekendId,
      teamA: matches.teamA,
      teamB: matches.teamB,
      oversPerSide: matches.oversPerSide,
      winner: matches.winner,
      marginRuns: matches.marginRuns,
      marginWickets: matches.marginWickets,
      notes: matches.notes,
      playedAt: matches.playedAt,
      weekendLabel: weekends.label,
      playedOn: weekends.playedOn,
    })
    .from(matches)
    .innerJoin(weekends, eq(matches.weekendId, weekends.id))
    .where(eq(matches.id, id));

  if (!match) return null;

  const batting = await db
    .select({
      id: battingScores.id,
      playerId: battingScores.playerId,
      playerName: players.name,
      team: battingScores.team,
      runs: battingScores.runs,
      balls: battingScores.balls,
      fours: battingScores.fours,
      sixes: battingScores.sixes,
      isOut: battingScores.isOut,
      dismissal: battingScores.dismissal,
    })
    .from(battingScores)
    .innerJoin(players, eq(battingScores.playerId, players.id))
    .where(eq(battingScores.matchId, id));

  const bowling = await db
    .select({
      id: bowlingScores.id,
      playerId: bowlingScores.playerId,
      playerName: players.name,
      team: bowlingScores.team,
      overs: bowlingScores.overs,
      balls: bowlingScores.balls,
      maidens: bowlingScores.maidens,
      runs: bowlingScores.runs,
      wickets: bowlingScores.wickets,
      wides: bowlingScores.wides,
      noBalls: bowlingScores.noBalls,
    })
    .from(bowlingScores)
    .innerJoin(players, eq(bowlingScores.playerId, players.id))
    .where(eq(bowlingScores.matchId, id));

  const fielding = await db
    .select({
      id: fieldingScores.id,
      playerId: fieldingScores.playerId,
      playerName: players.name,
      catches: fieldingScores.catches,
      runOuts: fieldingScores.runOuts,
      directHits: fieldingScores.directHits,
      stumpings: fieldingScores.stumpings,
    })
    .from(fieldingScores)
    .innerJoin(players, eq(fieldingScores.playerId, players.id))
    .where(eq(fieldingScores.matchId, id));

  return { ...match, batting, bowling, fielding };
}

function weekendFilter(weekendId?: number) {
  return weekendId ? eq(matches.weekendId, weekendId) : undefined;
}

export async function getBattingLeaderboard(
  weekendId?: number,
): Promise<BattingLeader[]> {
  const rows = await db
    .select({
      playerId: players.id,
      name: players.name,
      nickname: players.nickname,
      innings: sql<number>`count(${battingScores.id})`,
      runs: sql<number>`coalesce(sum(${battingScores.runs}), 0)`,
      balls: sql<number>`coalesce(sum(${battingScores.balls}), 0)`,
      notOuts: sql<number>`coalesce(sum(case when ${battingScores.isOut} = 0 then 1 else 0 end), 0)`,
      fours: sql<number>`coalesce(sum(${battingScores.fours}), 0)`,
      sixes: sql<number>`coalesce(sum(${battingScores.sixes}), 0)`,
      ducks: sql<number>`coalesce(sum(case when ${battingScores.runs} = 0 and ${battingScores.isOut} = 1 then 1 else 0 end), 0)`,
      dismissals: sql<number>`coalesce(sum(case when ${battingScores.isOut} = 1 then 1 else 0 end), 0)`,
    })
    .from(battingScores)
    .innerJoin(players, eq(battingScores.playerId, players.id))
    .innerJoin(matches, eq(battingScores.matchId, matches.id))
    .where(weekendFilter(weekendId))
    .groupBy(players.id)
    .orderBy(desc(sql`sum(${battingScores.runs})`));

  return rows.map((row) => {
    const outs = row.dismissals;
    const average = outs > 0 ? Math.round((row.runs / outs) * 10) / 10 : row.runs;
    return {
      playerId: row.playerId,
      name: row.name,
      nickname: row.nickname,
      innings: row.innings,
      runs: row.runs,
      balls: row.balls,
      notOuts: row.notOuts,
      fours: row.fours,
      sixes: row.sixes,
      ducks: row.ducks,
      strikeRate: strikeRate(row.runs, row.balls),
      average,
    };
  });
}

export async function getBowlingLeaderboard(
  weekendId?: number,
): Promise<BowlingLeader[]> {
  const rows = await db
    .select({
      playerId: players.id,
      name: players.name,
      nickname: players.nickname,
      innings: sql<number>`count(${bowlingScores.id})`,
      overs: sql<number>`coalesce(sum(${bowlingScores.overs}), 0)`,
      balls: sql<number>`coalesce(sum(${bowlingScores.balls}), 0)`,
      runs: sql<number>`coalesce(sum(${bowlingScores.runs}), 0)`,
      wickets: sql<number>`coalesce(sum(${bowlingScores.wickets}), 0)`,
      maidens: sql<number>`coalesce(sum(${bowlingScores.maidens}), 0)`,
    })
    .from(bowlingScores)
    .innerJoin(players, eq(bowlingScores.playerId, players.id))
    .innerJoin(matches, eq(bowlingScores.matchId, matches.id))
    .where(weekendFilter(weekendId))
    .groupBy(players.id)
    .orderBy(desc(sql`sum(${bowlingScores.wickets})`), sql`sum(${bowlingScores.runs})`);

  return rows.map((row) => ({
    playerId: row.playerId,
    name: row.name,
    nickname: row.nickname,
    innings: row.innings,
    overs: row.overs,
    balls: row.balls,
    runs: row.runs,
    wickets: row.wickets,
    maidens: row.maidens,
    economy: economy(row.runs, row.overs, row.balls),
    average:
      row.wickets > 0 ? Math.round((row.runs / row.wickets) * 10) / 10 : 0,
  }));
}

export async function getFieldingLeaderboard(
  weekendId?: number,
): Promise<FieldingLeader[]> {
  const rows = await db
    .select({
      playerId: players.id,
      name: players.name,
      nickname: players.nickname,
      catches: sql<number>`coalesce(sum(${fieldingScores.catches}), 0)`,
      runOuts: sql<number>`coalesce(sum(${fieldingScores.runOuts}), 0)`,
      directHits: sql<number>`coalesce(sum(${fieldingScores.directHits}), 0)`,
      stumpings: sql<number>`coalesce(sum(${fieldingScores.stumpings}), 0)`,
    })
    .from(fieldingScores)
    .innerJoin(players, eq(fieldingScores.playerId, players.id))
    .innerJoin(matches, eq(fieldingScores.matchId, matches.id))
    .where(weekendFilter(weekendId))
    .groupBy(players.id)
    .orderBy(
      desc(
        sql`coalesce(sum(${fieldingScores.catches}), 0) + coalesce(sum(${fieldingScores.runOuts}), 0) + coalesce(sum(${fieldingScores.directHits}), 0)`,
      ),
    );

  return rows.map((row) => ({
    playerId: row.playerId,
    name: row.name,
    nickname: row.nickname,
    catches: row.catches,
    runOuts: row.runOuts,
    directHits: row.directHits,
    stumpings: row.stumpings,
    total: row.catches + row.runOuts + row.directHits + row.stumpings,
  }));
}

export async function getMvpLeaderboard(
  weekendId?: number,
): Promise<MvpLeader[]> {
  const batting = await getBattingLeaderboard(weekendId);
  const bowling = await getBowlingLeaderboard(weekendId);
  const fielding = await getFieldingLeaderboard(weekendId);

  const map = new Map<
    number,
    {
      name: string;
      nickname: string | null;
      runs: number;
      balls: number;
      ducks: number;
      wickets: number;
      economy: number;
      catches: number;
      runOuts: number;
      directHits: number;
      matches: number;
    }
  >();

  for (const row of batting) {
    map.set(row.playerId, {
      name: row.name,
      nickname: row.nickname,
      runs: row.runs,
      balls: row.balls,
      ducks: row.ducks,
      wickets: 0,
      economy: 0,
      catches: 0,
      runOuts: 0,
      directHits: 0,
      matches: row.innings,
    });
  }

  for (const row of bowling) {
    const existing = map.get(row.playerId);
    if (existing) {
      existing.wickets = row.wickets;
      existing.economy = row.economy;
      existing.matches = Math.max(existing.matches, row.innings);
    } else {
      map.set(row.playerId, {
        name: row.name,
        nickname: row.nickname,
        runs: 0,
        balls: 0,
        ducks: 0,
        wickets: row.wickets,
        economy: row.economy,
        catches: 0,
        runOuts: 0,
        directHits: 0,
        matches: row.innings,
      });
    }
  }

  for (const row of fielding) {
    const existing = map.get(row.playerId);
    if (existing) {
      existing.catches = row.catches;
      existing.runOuts = row.runOuts;
      existing.directHits = row.directHits;
    } else {
      map.set(row.playerId, {
        name: row.name,
        nickname: row.nickname,
        runs: 0,
        balls: 0,
        ducks: 0,
        wickets: 0,
        economy: 0,
        catches: row.catches,
        runOuts: row.runOuts,
        directHits: row.directHits,
        matches: 0,
      });
    }
  }

  return Array.from(map.entries())
    .map(([playerId, row]) => ({
      playerId,
      name: row.name,
      nickname: row.nickname,
      matches: row.matches,
      runs: row.runs,
      wickets: row.wickets,
      mvpPoints: mvpPoints({
        runs: row.runs,
        strikeRate: strikeRate(row.runs, row.balls),
        wickets: row.wickets,
        economy: row.economy,
        catches: row.catches,
        runOuts: row.runOuts,
        directHits: row.directHits,
        ducks: row.ducks,
      }),
    }))
    .sort((a, b) => b.mvpPoints - a.mvpPoints);
}

export async function getDashboardSummary(weekendId?: number) {
  const [playerCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(players);

  const matchQuery = db
    .select({ count: sql<number>`count(*)` })
    .from(matches)
    .where(weekendFilter(weekendId));

  const [matchCount] = await matchQuery;

  const [topScorer] = await getBattingLeaderboard(weekendId);
  const [topBowler] = await getBowlingLeaderboard(weekendId);
  const [mvp] = await getMvpLeaderboard(weekendId);

  return {
    playerCount: playerCount?.count ?? 0,
    matchCount: matchCount?.count ?? 0,
    topScorer,
    topBowler,
    mvp,
  };
}

export async function getPlayerProfile(playerId: number) {
  const [player] = await db
    .select()
    .from(players)
    .where(eq(players.id, playerId));

  if (!player) return null;

  const batting = await getBattingLeaderboard();
  const bowling = await getBowlingLeaderboard();
  const fielding = await getFieldingLeaderboard();
  const mvp = await getMvpLeaderboard();

  const recentMatches = await db
    .select({
      matchId: battingScores.matchId,
      teamA: matches.teamA,
      teamB: matches.teamB,
      runs: battingScores.runs,
      balls: battingScores.balls,
      wickets: bowlingScores.wickets,
      playedAt: matches.playedAt,
      weekendLabel: weekends.label,
    })
    .from(battingScores)
    .innerJoin(matches, eq(battingScores.matchId, matches.id))
    .innerJoin(weekends, eq(matches.weekendId, weekends.id))
    .leftJoin(
      bowlingScores,
      and(
        eq(bowlingScores.matchId, matches.id),
        eq(bowlingScores.playerId, playerId),
      ),
    )
    .where(eq(battingScores.playerId, playerId))
    .orderBy(desc(matches.playedAt))
    .limit(8);

  return {
    player,
    batting: batting.find((row) => row.playerId === playerId),
    bowling: bowling.find((row) => row.playerId === playerId),
    fielding: fielding.find((row) => row.playerId === playerId),
    mvp: mvp.find((row) => row.playerId === playerId),
    recentMatches,
  };
}
