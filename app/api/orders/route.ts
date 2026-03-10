import prisma from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

const DEFAULT_LIMIT = 10;

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const cursorParam = searchParams.get("cursor");
    const limitParam = searchParams.get("limit");

    const limit = Math.min(Math.max(Number(limitParam) || DEFAULT_LIMIT, 1), 50);
    const cursor = cursorParam ? Number(cursorParam) : undefined;

    const orders = await prisma.order.findMany({
        take: limit + 1, // fetch one extra to check if there's a next page
        ...(cursor
            ? {
                cursor: { id: cursor },
                skip: 1, // skip the cursor item itself
            }
            : {}),
        orderBy: { createdAt: "desc" },
        include: {
            OrderItems: {
                include: {
                    product: true,
                },
            },
        },
    });

    const hasMore = orders.length > limit;
    const results = hasMore ? orders.slice(0, limit) : orders;
    const nextCursor = hasMore ? results[results.length - 1].id : null;

    return NextResponse.json({
        orders: results,
        nextCursor,
    });
}
