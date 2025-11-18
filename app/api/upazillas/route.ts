// api/upazillas

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const upazillas = await prisma.upazilla.findMany();

    return NextResponse.json(upazillas);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch upazillas" + error },
      { status: 500 }
    );
  }
}
