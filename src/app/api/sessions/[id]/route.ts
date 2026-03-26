import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const session = await prisma.parkingSession.findUnique({
      where: { id },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    return NextResponse.json(session);
  } catch (error) {
    console.error("Failed to fetch session:", error);
    return NextResponse.json(
      { error: "Failed to fetch session" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action } = body;

    if (!action || !["end", "pay"].includes(action)) {
      return NextResponse.json(
        { error: "action must be 'end' or 'pay'" },
        { status: 400 }
      );
    }

    const session = await prisma.parkingSession.findUnique({
      where: { id },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (action === "end") {
      if (session.status !== "active") {
        return NextResponse.json(
          { error: "Only active sessions can be ended" },
          { status: 400 }
        );
      }

      const now = new Date();
      const durationMs = now.getTime() - session.entryTime.getTime();
      const durationMinutes = Math.round(durationMs / 60000);
      const billableMinutes = Math.max(durationMinutes, 15);
      const totalCost = (billableMinutes / 60) * session.ratePerHour;

      const updated = await prisma.parkingSession.update({
        where: { id },
        data: {
          exitTime: now,
          duration: durationMinutes,
          totalCost,
          status: "completed",
        },
      });

      return NextResponse.json(updated);
    }

    if (action === "pay") {
      if (session.status !== "completed") {
        return NextResponse.json(
          { error: "Only completed sessions can be paid" },
          { status: 400 }
        );
      }

      const updated = await prisma.parkingSession.update({
        where: { id },
        data: { status: "paid" },
      });

      return NextResponse.json(updated);
    }
  } catch (error) {
    console.error("Failed to update session:", error);
    return NextResponse.json(
      { error: "Failed to update session" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const session = await prisma.parkingSession.findUnique({
      where: { id },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (session.status !== "active") {
      return NextResponse.json(
        { error: "Only active sessions can be cancelled" },
        { status: 400 }
      );
    }

    await prisma.parkingSession.delete({
      where: { id },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Failed to delete session:", error);
    return NextResponse.json(
      { error: "Failed to delete session" },
      { status: 500 }
    );
  }
}
