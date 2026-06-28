import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - Fetch all matches for the current user's requests
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all requests by the current user
    const userRequests = await prisma.request.findMany({
      where: { requesterId: session.user.id },
      select: { id: true },
    });

    const requestIds = userRequests.map(r => r.id);

    // Get all matches for these requests (Match = Request + Donation)
    const matches = await prisma.match.findMany({
      where: { 
        requestId: { in: requestIds }
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Get all offers for these requests (Offer = Request + Offer)
    const offers = await prisma.offer.findMany({
      where: {
        requestId: { in: requestIds }
      },
      include: {
        donor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Fetch full details for each match
    const matchesWithDetails = await Promise.all(
      matches.map(async (match) => {
        const [donation, matchRequest] = await Promise.all([
          prisma.donation.findUnique({
            where: { id: match.donationId },
            include: {
              donor: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          }),
          prisma.request.findUnique({
            where: { id: match.requestId },
            select: {
              id: true,
              name: true,
              description: true,
              pickupLocation: true,
              category: true,
              itemPicture: true,
              quantity: true,
            },
          }),
        ]);

        return {
          id: match.id,
          type: 'match' as const,
          donationId: match.donationId,
          requestId: match.requestId,
          quantityMatched: match.quantityMatched,
          status: match.status,
          createdAt: match.createdAt.toISOString(),
          donation: donation ? {
            name: donation.name,
            pickupLocation: donation.pickupLocation,
            category: donation.category,
            itemPicture: donation.itemPicture,
            donor: {
              name: donation.donor.name,
              email: donation.donor.email,
            },
          } : null,
          request: matchRequest ? {
            id: matchRequest.id,
            name: matchRequest.name,
            description: matchRequest.description,
            pickupLocation: matchRequest.pickupLocation,
            category: matchRequest.category,
            itemPicture: matchRequest.itemPicture,
            quantity: matchRequest.quantity,
          } : null,
        };
      })
    );

    // Map offers to similar structure
    const offersWithDetails = offers.map((offer) => ({
      id: offer.id,
      type: 'offer' as const,
      offerId: offer.id,
      requestId: offer.requestId, // Include requestId
      quantityMatched: offer.quantity,
      status: offer.status,
      createdAt: offer.createdAt.toISOString(),
      offer: {
        message: offer.message,
        donor: {
          name: offer.donor.name,
          email: offer.donor.email,
        },
      },
    }));

    // Combine and sort by date
    const allMatches = [...matchesWithDetails, ...offersWithDetails].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json(allMatches);
  } catch (e) {
    console.error("Failed to fetch matches", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST - Create a match between request and donation (automatic matching only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { requestId, donationId, quantity } = body;

    if (!requestId || !donationId || !quantity || quantity <= 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Verify request belongs to user
    const userRequest = await prisma.request.findUnique({
      where: { id: requestId },
    });

    if (!userRequest || userRequest.requesterId !== session.user.id) {
      return NextResponse.json({ error: "Request not found" }, { status: 403 });
    }

    // Handle donation match (from automatic matching)
    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
      include: { donor: true },
    });

    if (!donation || donation.status !== "MATCHED" || donation.matchStatus !== "PENDING") {
      return NextResponse.json({ error: "Donation not available" }, { status: 400 });
    }

    if (quantity > donation.quantity) {
      return NextResponse.json({ error: "Quantity exceeds available amount" }, { status: 400 });
    }

    // Update donation matchStatus to ACCEPTED
    await prisma.donation.update({
      where: { id: donationId },
      data: { 
        matchStatus: "ACCEPTED",
      },
    });

    // Update Match record status to ACCEPTED
    await prisma.match.updateMany({
      where: {
        donationId,
        requestId,
        status: "PENDING",
      },
      data: {
        status: "ACCEPTED",
      },
    });

    // Update request status to MATCHED with matchStatus ACCEPTED
    await prisma.request.update({
      where: { id: requestId },
      data: { 
        status: "MATCHED",
        matchStatus: "ACCEPTED",
      },
    });

    // Notify donor
    await prisma.notification.create({
      data: {
        userId: donation.donor.id,
        title: "Your donation has been matched!",
        message: `Your donation "${donation.name}" has been selected by a requester for "${userRequest.name}". They will contact you soon.`,
        donationId,
        requestId,
      },
    });

    return NextResponse.json({
      donor: {
        name: donation.donor.name,
        email: donation.donor.email,
        phone: donation.donor.phone,
      },
      requestStatus: "MATCHED",
    });
  } catch (e) {
    console.error("Failed to create match", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
