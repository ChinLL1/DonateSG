import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { role } = await request.json();

    if (role !== "DONOR" && role !== "REQUESTER") {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    // Check if user already has a role
    const existingUser = await prisma.user.findUnique({
      where: { email: session.user.email! },
    });

    if (existingUser?.role) {
      return NextResponse.json(
        { error: "User already has a role assigned" },
        { status: 400 }
      );
    }

    // Update user role
    const updatedUser = await prisma.user.update({
      where: { email: session.user.email! },
      data: { role },
    });

    return NextResponse.json({ success: true, role: updatedUser.role });
  } catch (error) {
    console.error("Error setting role:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
