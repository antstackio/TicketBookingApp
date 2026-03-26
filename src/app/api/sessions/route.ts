import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where = status ? { status } : {};

    const sessions = await prisma.parkingSession.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const [
      totalActive,
      activeCars,
      activeBikes,
      completedToday,
      todayRevenueAgg,
      totalRevenueAgg,
    ] = await Promise.all([
      prisma.parkingSession.count({
        where: { status: "active" },
      }),
      prisma.parkingSession.count({
        where: { status: "active", vehicleType: "car" },
      }),
      prisma.parkingSession.count({
        where: { status: "active", vehicleType: "bike" },
      }),
      prisma.parkingSession.count({
        where: {
          status: { in: ["completed", "paid"] },
          exitTime: { gte: todayStart },
        },
      }),
      prisma.parkingSession.aggregate({
        _sum: { totalCost: true },
        where: {
          status: "paid",
          exitTime: { gte: todayStart },
        },
      }),
      prisma.parkingSession.aggregate({
        _sum: { totalCost: true },
        where: { status: "paid" },
      }),
    ]);

    const stats = {
      totalActive,
      activeCars,
      activeBikes,
      completedToday,
      todayRevenue: todayRevenueAgg._sum.totalCost ?? 0,
      totalRevenue: totalRevenueAgg._sum.totalCost ?? 0,
    };

    return NextResponse.json({ sessions, stats });
  } catch (error) {
    console.error("Failed to fetch sessions:", error);
    return NextResponse.json(
      { error: "Failed to fetch sessions" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vehicleNumber, vehicleType, location, ratePerHour } = body;

    if (!vehicleNumber) {
      return NextResponse.json(
        { error: "vehicleNumber is required" },
        { status: 400 }
      );
    }

    if (!vehicleType || !["car", "bike"].includes(vehicleType)) {
      return NextResponse.json(
        { error: "vehicleType must be 'car' or 'bike'" },
        { status: 400 }
      );
    }

    const defaultRate = vehicleType === "car" ? 5 : 2;

    const session = await prisma.parkingSession.create({
      data: {
        vehicleNumber,
        vehicleType,
        location: location ?? null,
        ratePerHour: ratePerHour ?? defaultRate,
        entryTime: new Date(),
        status: "active",
      },
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    console.error("Failed to create session:", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}
