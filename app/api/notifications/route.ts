import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - List current user's notifications (sorted by latest time)
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const items = await prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" }, // Sort by latest time first
      take: 50,
    });

    return NextResponse.json(items);
  } catch (e) {
    console.error("Failed to fetch notifications", e);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

// PATCH - Mark notifications as read
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const ids: string[] = body.ids || [];
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "No ids provided" }, { status: 400 });
    }

    await prisma.notification.updateMany({
      where: { id: { in: ids }, userId: session.user.id, readAt: null },
      data: { readAt: new Date() },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Failed to mark notifications read", e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

// DELETE - Delete notifications
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const ids: string[] = body.ids || [];
    
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "No ids provided" }, { status: 400 });
    }

    // Delete notifications that belong to the user
    const result = await prisma.notification.deleteMany({
      where: { 
        id: { in: ids }, 
        userId: session.user.id 
      },
    });

    return NextResponse.json({ 
      ok: true, 
      deleted: result.count 
    });
  } catch (e) {
    console.error("Failed to delete notifications", e);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
