import { relations } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const players = sqliteTable("players", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  nickname: text("nickname"),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const weekends = sqliteTable("weekends", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  label: text("label").notNull(),
  playedOn: text("played_on").notNull(),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const matches = sqliteTable("matches", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  weekendId: integer("weekend_id")
    .notNull()
    .references(() => weekends.id, { onDelete: "cascade" }),
  teamA: text("team_a").notNull(),
  teamB: text("team_b").notNull(),
  oversPerSide: integer("overs_per_side").notNull().default(6),
  winner: text("winner"),
  marginRuns: integer("margin_runs"),
  marginWickets: integer("margin_wickets"),
  notes: text("notes"),
  playedAt: text("played_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const battingScores = sqliteTable("batting_scores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  matchId: integer("match_id")
    .notNull()
    .references(() => matches.id, { onDelete: "cascade" }),
  playerId: integer("player_id")
    .notNull()
    .references(() => players.id, { onDelete: "cascade" }),
  team: text("team").notNull(),
  runs: integer("runs").notNull().default(0),
  balls: integer("balls").notNull().default(0),
  fours: integer("fours").notNull().default(0),
  sixes: integer("sixes").notNull().default(0),
  isOut: integer("is_out", { mode: "boolean" }).notNull().default(false),
  dismissal: text("dismissal"),
});

export const bowlingScores = sqliteTable("bowling_scores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  matchId: integer("match_id")
    .notNull()
    .references(() => matches.id, { onDelete: "cascade" }),
  playerId: integer("player_id")
    .notNull()
    .references(() => players.id, { onDelete: "cascade" }),
  team: text("team").notNull(),
  overs: integer("overs").notNull().default(0),
  balls: integer("balls").notNull().default(0),
  maidens: integer("maidens").notNull().default(0),
  runs: integer("runs").notNull().default(0),
  wickets: integer("wickets").notNull().default(0),
  wides: integer("wides").notNull().default(0),
  noBalls: integer("no_balls").notNull().default(0),
});

export const fieldingScores = sqliteTable("fielding_scores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  matchId: integer("match_id")
    .notNull()
    .references(() => matches.id, { onDelete: "cascade" }),
  playerId: integer("player_id")
    .notNull()
    .references(() => players.id, { onDelete: "cascade" }),
  catches: integer("catches").notNull().default(0),
  runOuts: integer("run_outs").notNull().default(0),
  directHits: integer("direct_hits").notNull().default(0),
  stumpings: integer("stumpings").notNull().default(0),
});

export const playersRelations = relations(players, ({ many }) => ({
  battingScores: many(battingScores),
  bowlingScores: many(bowlingScores),
  fieldingScores: many(fieldingScores),
}));

export const weekendsRelations = relations(weekends, ({ many }) => ({
  matches: many(matches),
}));

export const matchesRelations = relations(matches, ({ one, many }) => ({
  weekend: one(weekends, {
    fields: [matches.weekendId],
    references: [weekends.id],
  }),
  battingScores: many(battingScores),
  bowlingScores: many(bowlingScores),
  fieldingScores: many(fieldingScores),
}));
