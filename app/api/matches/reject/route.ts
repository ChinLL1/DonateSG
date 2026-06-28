import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST - Reject unselected donations and offers
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { requestId, donationId, offerId } = body;

    if (!requestId || (!donationId && !offerId)) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Verify request belongs to user
    const userRequest = await prisma.request.findUnique({
      where: { id: requestId },
    });

    if (!userRequest || userRequest.requesterId !== session.user.id) {
      return NextResponse.json({ error: "Request not found" }, { status: 403 });
    }

    let donor: any;
    let itemName: string;

    if (donationId) {
      // Handle donation rejection
      const donation = await prisma.donation.findUnique({
        where: { id: donationId },
        include: { donor: true },
      });

      if (!donation) {
        return NextResponse.json({ error: "Donation not found" }, { status: 404 });
      }

      donor = donation.donor;
      itemName = donation.name;

      // Update Match record status to REJECTED
      await prisma.match.updateMany({
        where: {
          donationId,
          requestId,
          status: "PENDING",
        },
        data: {
          status: "REJECTED",
        },
      });

      // Reset donation to OPEN status with null matchStatus
      await prisma.donation.update({
        where: { id: donationId },
        data: {
          status: "OPEN",
          matchStatus: null,
        },
      });

      // Notify donor
      await prisma.notification.create({
        data: {
          userId: donor.id,
          title: "Donation match not selected",
          message: `Your donation "${itemName}" was not selected for "${userRequest.name}". It is now available for other requests.`,
          donationId,
        },
      });
    } else if (offerId) {
      // Handle offer rejection
      const offer = await prisma.offer.findUnique({
        where: { id: offerId },
        include: { donor: true },
      });

      if (!offer) {
        return NextResponse.json({ error: "Offer not found" }, { status: 404 });
      }

      donor = offer.donor;
      itemName = `offer for ${userRequest.name}`;

      // Update offer status to REJECTED
      await prisma.offer.update({
        where: { id: offerId },
        data: {
          status: "REJECTED",
        },
      });

      // Notify donor
      await prisma.notification.create({
        data: {
          userId: donor.id,
          title: "Offer not accepted",
          message: `Your offer for "${userRequest.name}" was not selected by the requester.`,
          requestId,
        },
      });
    } else {
      return NextResponse.json({ error: "Invalid rejection type" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: donationId ? "Donation rejected" : "Offer rejected",
    });
  } catch (e) {
    console.error("Failed to reject match", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
