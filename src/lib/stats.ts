export function strikeRate(runs: number, balls: number): number {
  if (balls === 0) return 0;
  return Math.round((runs / balls) * 1000) / 10;
}

export function economy(runs: number, overs: number, balls: number): number {
  const totalBalls = overs * 6 + balls;
  if (totalBalls === 0) return 0;
  return Math.round((runs / totalBalls) * 60 * 10) / 10;
}

export function bowlingOversLabel(overs: number, balls: number): string {
  return balls > 0 ? `${overs}.${balls}` : `${overs}`;
}

export function mvpPoints(stats: {
  runs: number;
  strikeRate: number;
  wickets: number;
  economy: number;
  catches: number;
  runOuts: number;
  directHits: number;
  ducks: number;
}): number {
  let points = stats.runs;
  if (stats.strikeRate >= 120) points += 10;
  if (stats.strikeRate >= 150) points += 10;
  points += stats.wickets * 25;
  if (stats.economy > 0 && stats.economy <= 6) points += 15;
  else if (stats.economy > 0 && stats.economy <= 8) points += 8;
  points += stats.catches * 12;
  points += stats.runOuts * 10;
  points += stats.directHits * 8;
  points -= stats.ducks * 10;
  return Math.round(points);
}

export type BattingLeader = {
  playerId: number;
  name: string;
  nickname: string | null;
  innings: number;
  runs: number;
  balls: number;
  notOuts: number;
  fours: number;
  sixes: number;
  ducks: number;
  strikeRate: number;
  average: number;
};

export type BowlingLeader = {
  playerId: number;
  name: string;
  nickname: string | null;
  innings: number;
  overs: number;
  balls: number;
  runs: number;
  wickets: number;
  maidens: number;
  economy: number;
  average: number;
};

export type FieldingLeader = {
  playerId: number;
  name: string;
  nickname: string | null;
  catches: number;
  runOuts: number;
  directHits: number;
  stumpings: number;
  total: number;
};

export type MvpLeader = {
  playerId: number;
  name: string;
  nickname: string | null;
  matches: number;
  mvpPoints: number;
  runs: number;
  wickets: number;
};
