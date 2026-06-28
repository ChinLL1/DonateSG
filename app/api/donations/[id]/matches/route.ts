import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - Fetch actual matches for a donation from Match schema
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const { id: donationId } = await params;

    // Get the donation
    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
      select: {
        id: true,
        name: true,
        description: true,
        category: true,
        status: true,
        matchStatus: true,
        donorId: true,
      },
    });

    if (!donation) {
      return NextResponse.json(
        { error: "Donation not found" },
        { status: 404 }
      );
    }

    // Verify the donation belongs to the user
    if (donation.donorId !== session.user.id) {
      return NextResponse.json(
        { error: "You can only view matches for your own donations" },
        { status: 403 }
      );
    }

    // Fetch actual matches from Match schema where donationId matches
    const matches = await prisma.match.findMany({
      where: {
        donationId: donationId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Fetch full details for each match
    const matchesWithDetails = await Promise.all(
      matches.map(async (match) => {
        // Get request details
        const matchRequest = await prisma.request.findUnique({
          where: { id: match.requestId },
          include: {
            requester: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        });

        return {
          id: match.id,
          donationId: match.donationId,
          requestId: match.requestId,
          quantityMatched: match.quantityMatched,
          similarityScore: match.similarityScore, // Include similarity score
          status: match.status,
          createdAt: match.createdAt.toISOString(),
          request: matchRequest ? {
            id: matchRequest.id,
            name: matchRequest.name,
            description: matchRequest.description,
            pickupLocation: matchRequest.pickupLocation,
            quantity: matchRequest.quantity,
            priority: matchRequest.priority,
            status: matchRequest.status,
            category: matchRequest.category,
            itemPicture: matchRequest.itemPicture,
            requester: {
              id: matchRequest.requester.id,
              name: matchRequest.requester.name,
              email: matchRequest.requester.email,
              phone: matchRequest.requester.phone,
            },
          } : null,
        };
      })
    );
    // console.log("Matches with details:", matchesWithDetails);
    return NextResponse.json({
      donation: {
        id: donation.id,
        name: donation.name,
        description: donation.description,
        category: donation.category,
        status: donation.status,
        matchStatus: donation.matchStatus,
      },
      matches: matchesWithDetails,
    });
  } catch (error) {
    console.error("Error fetching donation matches:", error);
    return NextResponse.json(
      { error: "Failed to fetch matches" },
      { status: 500 }
    );
  }
}
