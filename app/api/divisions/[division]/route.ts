// api/divisions/[division]/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ division: string }> }
) {
  try {
    const { division } = await params;
    const divisionExist = await prisma.division.findFirst({
      where: {
        name: {
          equals: division,
          mode: "insensitive",
        },
      },
    });

    if (!divisionExist) {
      return NextResponse.json(
        { error: "Division not found" },
        { status: 404 }
      );
    }

    const districts = await prisma.district.findMany({
      where: {
        divisionId: divisionExist.id,
      },
    });

    return NextResponse.json(districts);
  } catch (error) {
    console.error("Error fetching districts:", error);
    return NextResponse.json(
      { error: "Failed to fetch districts: " + error },
      { status: 500 }
    );
  }
}
