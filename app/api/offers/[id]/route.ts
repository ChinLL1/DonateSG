import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// PATCH - Accept or reject an offer
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: offerId } = await params;
    const body = await request.json();
    const { action } = body; // "accept", "reject", or "complete"

    if (!action || !["accept", "reject", "complete"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Get the offer with request and donation details
    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
      include: {
        donor: { select: { id: true, name: true, email: true } },
      },
    });

    if (!offer) {
      return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    }

    // Verify the request belongs to the user
    const userRequest = await prisma.request.findUnique({
      where: { id: offer.requestId },
      select: { id: true, requesterId: true, name: true, status: true, quantity: true },
    });

    if (!userRequest || userRequest.requesterId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (action === "accept") {
      // Update offer status to ACCEPTED
      await prisma.offer.update({
        where: { id: offerId },
        data: { status: "ACCEPTED" },
      });

      // Update request status to MATCHED with matchStatus ACCEPTED
      await prisma.request.update({
        where: { id: offer.requestId },
        data: { 
          status: "MATCHED",
          matchStatus: "ACCEPTED",
        },
      });

      // Notify donor of acceptance
      await prisma.notification.create({
        data: {
          userId: offer.donor.id,
          title: "Offer Accepted!",
          message: `Your offer for "${userRequest.name}" has been accepted! The requester will contact you soon.`,
          requestId: offer.requestId,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Offer accepted",
        donor: {
          name: offer.donor.name,
          email: offer.donor.email,
        },
      });
    } else if (action === "complete") {
      // Mark offer as complete
      await prisma.offer.update({
        where: { id: offerId },
        data: { status: "COMPLETED" },
      });

      // DO NOT update request status here - let the client check if all items are complete
      // The ViewMatchedDonationsDialog will update request status when ALL donations/offers are complete

      // Notify donor of completion
      await prisma.notification.create({
        data: {
          userId: offer.donor.id,
          title: "Donation Completed!",
          message: `The donation for "${userRequest.name}" has been marked as complete. Thank you for your generosity!`,
          requestId: offer.requestId,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Offer marked as complete",
      });
    } else {
      // Reject the offer
      await prisma.offer.update({
        where: { id: offerId },
        data: { status: "REJECTED" },
      });

      // Notify donor of rejection
      await prisma.notification.create({
        data: {
          userId: offer.donor.id,
          title: "Offer Declined",
          message: `Your offer for "${userRequest.name}" was not selected. Thank you for your generosity!`,
          requestId: offer.requestId,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Offer rejected",
      });
    }
  } catch (e) {
    console.error("Failed to update offer", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
