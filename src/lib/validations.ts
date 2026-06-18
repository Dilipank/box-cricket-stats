import { z } from "zod";

export const playerSchema = z.object({
  name: z.string().min(1, "Name is required").max(80),
  nickname: z.string().max(40).optional(),
});

export const weekendSchema = z.object({
  label: z.string().min(1, "Label is required").max(80),
  playedOn: z.string().min(1, "Date is required"),
});

export const battingLineSchema = z.object({
  playerId: z.number().int().positive(),
  team: z.string().min(1),
  runs: z.number().int().min(0),
  balls: z.number().int().min(0),
  fours: z.number().int().min(0).default(0),
  sixes: z.number().int().min(0).default(0),
  isOut: z.boolean().default(false),
  dismissal: z.string().optional(),
});

export const bowlingLineSchema = z.object({
  playerId: z.number().int().positive(),
  team: z.string().min(1),
  overs: z.number().int().min(0).default(0),
  balls: z.number().int().min(0).max(5).default(0),
  maidens: z.number().int().min(0).default(0),
  runs: z.number().int().min(0).default(0),
  wickets: z.number().int().min(0).default(0),
  wides: z.number().int().min(0).default(0),
  noBalls: z.number().int().min(0).default(0),
});

export const fieldingLineSchema = z.object({
  playerId: z.number().int().positive(),
  catches: z.number().int().min(0).default(0),
  runOuts: z.number().int().min(0).default(0),
  directHits: z.number().int().min(0).default(0),
  stumpings: z.number().int().min(0).default(0),
});

export const matchSchema = z.object({
  weekendId: z.number().int().positive(),
  teamA: z.string().min(1),
  teamB: z.string().min(1),
  oversPerSide: z.number().int().min(1).max(20).default(6),
  winner: z.string().optional(),
  marginRuns: z.number().int().min(0).optional(),
  marginWickets: z.number().int().min(0).max(10).optional(),
  notes: z.string().optional(),
  batting: z.array(battingLineSchema).default([]),
  bowling: z.array(bowlingLineSchema).default([]),
  fielding: z.array(fieldingLineSchema).default([]),
});
