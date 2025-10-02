import { NextRequest } from "next/server";
import { prisma } from "@/entities/Db";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const doc = await prisma.document.delete({
    where: { id },
  });

  return Response.json(doc);
}
