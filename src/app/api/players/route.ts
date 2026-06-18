import { NextResponse } from "next/server";
import { db } from "@/db";
import { players } from "@/db/schema";
import { getPlayers } from "@/lib/queries";
import { playerSchema } from "@/lib/validations";

export async function GET() {
  const data = await getPlayers();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = playerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const [player] = await db
    .insert(players)
    .values({
      name: parsed.data.name.trim(),
      nickname: parsed.data.nickname?.trim() || null,
    })
    .returning();

  return NextResponse.json(player, { status: 201 });
}
