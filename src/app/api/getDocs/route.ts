import type { NextRequest } from "next/server";
import { prisma } from "@/entities/Db";

export async function GET(req: NextRequest) {
  const docs = await prisma.document.findMany({
    where: {
      files: {
        some: {
          NOT: {
            path: {
              endsWith: ".pdf",
            },
          },
        },
      },
    },
    include: {
      files: true,
    },
  });

  const docsWithFirstFile = docs.map((doc) => ({
    ...doc,
    files: doc.files.slice(0, 1),
  }));

  return Response.json(docsWithFirstFile);
}
