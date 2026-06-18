import { NextResponse } from "next/server";
import {
  getBattingLeaderboard,
  getBowlingLeaderboard,
  getFieldingLeaderboard,
  getMvpLeaderboard,
} from "@/lib/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const weekendIdParam = searchParams.get("weekendId");
  const weekendId = weekendIdParam
    ? Number.parseInt(weekendIdParam, 10)
    : undefined;

  const [batting, bowling, fielding, mvp] = await Promise.all([
    getBattingLeaderboard(weekendId),
    getBowlingLeaderboard(weekendId),
    getFieldingLeaderboard(weekendId),
    getMvpLeaderboard(weekendId),
  ]);

  return NextResponse.json({ batting, bowling, fielding, mvp });
}
