// api/postoffices/[postoffice]/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ postoffice: string }> }
) {
  try {
    const { postoffice } = await params;
    const postofficeExist = await prisma.postOffice.findFirst({
      where: {
        name: {
          equals: postoffice,
          mode: "insensitive",
        },
      },
    });

    if (!postofficeExist) {
      return NextResponse.json(
        { error: "Post Office not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(postofficeExist);
  } catch (error) {
    console.error("Error fetching postOffice:", error);
    return NextResponse.json(
      { error: "Failed to fetch postOffice: " + error },
      { status: 500 }
    );
  }
}
