// app/api/divisions/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const divisions = await prisma.division.findMany();
  return NextResponse.json(divisions);
}
