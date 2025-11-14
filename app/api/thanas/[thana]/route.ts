// api/thanas/[thana]/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ thana: string }> }
) {
  try {
    const { thana } = await params;
    const thanaExist = await prisma.thana.findFirst({
      where: {
        name: {
          equals: thana,
          mode: "insensitive",
        },
      },
    });

    if (!thanaExist) {
      return NextResponse.json({ error: "Thana not found" }, { status: 404 });
    }

    const subOffice = await prisma.subOffice.findMany({
      where: {
        thanaId: thanaExist.id,
      },
    });

    return NextResponse.json(subOffice);
  } catch (error) {
    console.error("Error fetching subOffice:", error);
    return NextResponse.json(
      { error: "Failed to fetch subOffice: " + error },
      { status: 500 }
    );
  }
}
