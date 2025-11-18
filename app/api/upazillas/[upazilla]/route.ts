// api/thanas/[thana]/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ upazilla: string }> }
) {
  try {
    const { upazilla } = await params;
    const upazillaExist = await prisma.upazilla.findFirst({
      where: {
        name: {
          equals: upazilla,
          mode: "insensitive",
        },
      },
    });

    if (!upazillaExist) {
      return NextResponse.json(
        { error: "Upazilla not found" },
        { status: 404 }
      );
    }

    const postOffice = await prisma.postOffice.findMany({
      where: {
        upazillaId: upazillaExist.id,
      },
    });

    return NextResponse.json(postOffice);
  } catch (error) {
    console.error("Error fetching postOffice:", error);
    return NextResponse.json(
      { error: "Failed to fetch postOffice: " + error },
      { status: 500 }
    );
  }
}
