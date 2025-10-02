import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../entities/Db";

export async function POST(req: NextRequest) {
  const { id, text } = await req.json();

  if (!id || !text) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const bbox = await prisma.photo.update({
    where: { id },
    data: {
      text,
    },
  });

  return NextResponse.json(bbox);
}
