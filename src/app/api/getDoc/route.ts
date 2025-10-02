import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../entities/Db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID is required" }, { status: 400 });
  }

  const doc = await prisma.document.findUnique({
    where: {
      id,
    },
    include: {
      files: {
        include: {
          photos: true,
        },
      },
    },
  });

  return NextResponse.json(doc);
}
