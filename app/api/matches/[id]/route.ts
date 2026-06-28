import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// PATCH - Mark match as complete
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: matchId } = await params;

    // Get the match with request details
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      select: {
        id: true,
        requestId: true,
        donationId: true,
        status: true,
      },
    });

    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    // Verify the request belongs to the user
    const userRequest = await prisma.request.findUnique({
      where: { id: match.requestId },
      select: { id: true, requesterId: true, name: true },
    });

    if (!userRequest || userRequest.requesterId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Update match status to COMPLETED
    await prisma.match.update({
      where: { id: matchId },
      data: { status: "COMPLETED" },
    });

    // Update donation status to FULFILLED with matchStatus COMPLETED
    await prisma.donation.update({
      where: { id: match.donationId },
      data: { 
        status: "FULFILLED",
        matchStatus: "COMPLETED",
      },
    });

    // Check if all matches AND offers for this request are completed
    const allMatches = await prisma.match.findMany({
      where: { 
        requestId: match.requestId,
        status: { in: ["ACCEPTED", "COMPLETED"] }
      },
    });

    const allOffers = await prisma.offer.findMany({
      where: { 
        requestId: match.requestId,
        status: { in: ["ACCEPTED", "COMPLETED"] }
      },
    });

    const allMatchesCompleted = allMatches.every(m => m.status === "COMPLETED");
    const allOffersCompleted = allOffers.length === 0 || allOffers.every(o => o.status === "COMPLETED");

    // Only update request to FULFILLED if ALL matches AND offers are completed
    if (allMatchesCompleted && allOffersCompleted) {
      await prisma.request.update({
        where: { id: match.requestId },
        data: { 
          status: "FULFILLED",
          matchStatus: "COMPLETED",
        },
      });
    }

    // Get donor to notify
    const donation = await prisma.donation.findUnique({
      where: { id: match.donationId },
      select: { donorId: true, name: true },
    });

    if (donation) {
      await prisma.notification.create({
        data: {
          userId: donation.donorId,
          title: "Donation Completed!",
          message: `Your donation "${donation.name}" for request "${userRequest.name}" has been marked as complete. Thank you!`,
          requestId: match.requestId,
          donationId: match.donationId,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Match marked as complete",
    });
  } catch (e) {
    console.error("Failed to complete match", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
