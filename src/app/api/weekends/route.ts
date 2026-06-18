import { NextResponse } from "next/server";
import { db } from "@/db";
import { weekends } from "@/db/schema";
import { getWeekends } from "@/lib/queries";
import { weekendSchema } from "@/lib/validations";

export async function GET() {
  const data = await getWeekends();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = weekendSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const [weekend] = await db
    .insert(weekends)
    .values({
      label: parsed.data.label.trim(),
      playedOn: parsed.data.playedOn,
    })
    .returning();

  return NextResponse.json(weekend, { status: 201 });
}
