// api/districts/[district]/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ district: string }> }
) {
  try {
    const { district } = await params;
    const districtExist = await prisma.district.findFirst({
      where: {
        name: {
          equals: district,
          mode: "insensitive",
        },
      },
    });

    if (!districtExist) {
      return NextResponse.json(
        { error: "District not found" },
        { status: 404 }
      );
    }

    const thanas = await prisma.thana.findMany({
      where: {
        districtId: districtExist.id,
      },
    });

    return NextResponse.json(thanas);
  } catch (error) {
    console.error("Error fetching thanas:", error);
    return NextResponse.json(
      { error: "Failed to fetch thanas: " + error },
      { status: 500 }
    );
  }
}
