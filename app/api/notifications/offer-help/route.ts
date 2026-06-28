import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get the donor's information
    const donor = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!donor) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Fetch all offers by this donor
    const offers = await prisma.offer.findMany({
      where: { donorId: donor.id },
      include: {
        donor: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(offers);
  } catch (error) {
    console.error("Error fetching offers:", error);
    return NextResponse.json(
      { error: "Failed to fetch offers" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { requestId, message, quantity } = await req.json();

    if (!requestId || !message || !quantity) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get the donor's information
    const donor = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, name: true, email: true },
    });

    if (!donor) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Get the request to validate quantity and get requester info
    const request = await prisma.request.findUnique({
      where: { id: requestId },
      select: { quantity: true, requesterId: true, name: true },
    });

    if (!request) {
      return NextResponse.json(
        { error: "Request not found" },
        { status: 404 }
      );
    }

    if (quantity > request.quantity) {
      return NextResponse.json(
        { error: "Quantity exceeds request quantity" },
        { status: 400 }
      );
    }

    // Create offer
    const offer = await prisma.offer.create({
      data: {
        requestId,
        donorId: donor.id,
        message,
        quantity,
        status: "PENDING",
      },
    });

    // Create notification for the requester
    await prisma.notification.create({
      data: {
        userId: request.requesterId,
        title: "New Offer for Your Request",
        message: `${donor.name || donor.email} offered ${quantity} item(s) for "${request.name}". Check the matches to accept.`,
        requestId: requestId,
      },
    });

    return NextResponse.json({ success: true, offerId: offer.id });
  } catch (error) {
    console.error("Error creating offer:", error);
    return NextResponse.json(
      { error: "Failed to send offer" },
      { status: 500 }
    );
  }
}
