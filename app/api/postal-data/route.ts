// app/api/postal-data/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type {
  DivisionWithRelations,
  PostalPaginatedResponse,
} from "@/types/postal";

const PAGE_SIZE = 100;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const skip = (page - 1) * PAGE_SIZE;

    const totalRecords = await prisma.division.count();
    const totalPages = Math.ceil(totalRecords / PAGE_SIZE);

    const divisions: DivisionWithRelations[] = await prisma.division.findMany({
      skip,
      take: PAGE_SIZE,
      orderBy: { name: "asc" },
      include: {
        districts: {
          orderBy: { name: "asc" },
          include: {
            upazillas: {
              orderBy: { name: "asc" },
              include: {
                postOffices: {
                  orderBy: { name: "asc" },
                  select: {
                    name: true,
                    postCode: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    const response: PostalPaginatedResponse = {
      data: divisions,
      pagination: {
        currentPage: page,
        totalPages,
        totalRecords,
        hasNext: page < totalPages,
        hasPrev: page > 1,
        pageSize: PAGE_SIZE,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching postal data:", error);
    return NextResponse.json(
      { error: "Failed to fetch postal data" },
      { status: 500 }
    );
  }
}
