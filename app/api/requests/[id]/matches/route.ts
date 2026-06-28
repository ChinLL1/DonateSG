import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - Get matched donations for a specific request
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: requestId } = await params;

    // Verify the request belongs to the user
    const userRequest = await prisma.request.findUnique({
      where: { id: requestId },
      select: { requesterId: true, quantity: true, status: true },
    });

    if (!userRequest || userRequest.requesterId !== session.user.id) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    // Fetch PENDING matches for this request
    const pendingMatches = await prisma.match.findMany({
      where: {
        requestId,
        status: "PENDING",
      },
    });

    // Get donation details for these matches
    const donations = await Promise.all(
      pendingMatches.map(async (match) => {
        const donation = await prisma.donation.findUnique({
          where: { id: match.donationId },
          include: {
            donor: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        });
        // Add similarity score to the donation object
        return donation ? { ...donation, similarityScore: match.similarityScore } : null;
      })
    );

    // Filter out any null donations and only keep donations with matchStatus PENDING
    const validDonations = donations.filter((d) => d !== null && d.matchStatus === "PENDING");

    // Fetch pending offers for this request
    const offers = await prisma.offer.findMany({
      where: {
        requestId,
        status: "PENDING",
      },
      include: {
        donor: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    return NextResponse.json({
      donations: validDonations,
      offers,
      request: userRequest,
    });
  } catch (e) {
    console.error("Failed to get matched donations", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
