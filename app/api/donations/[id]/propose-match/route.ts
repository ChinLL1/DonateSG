import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST - Donor proposes a match with a request
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: donationId } = await params;
    const body = await request.json();
    const { requestId } = body;

    if (!requestId) {
      return NextResponse.json({ error: "Request ID is required" }, { status: 400 });
    }

    // Verify donation belongs to user and is available
    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
    });

    if (!donation || donation.donorId !== session.user.id) {
      return NextResponse.json({ error: "Donation not found" }, { status: 403 });
    }

    if (donation.status !== "OPEN") {
      return NextResponse.json({ error: "Donation is not available" }, { status: 400 });
    }

    // Verify request exists and is open
    const targetRequest = await prisma.request.findUnique({
      where: { id: requestId },
      include: {
        requester: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!targetRequest || targetRequest.status === "FULFILLED") {
      return NextResponse.json({ error: "Request not available" }, { status: 400 });
    }

    // Update donation matchStatus to PENDING
    const updatedDonation = await prisma.donation.update({
      where: { id: donationId },
      data: { 
        matchStatus: "PENDING",
        status: "MATCHED" // Also update status to MATCHED
      },
    });

    // Notify requester
    await prisma.notification.create({
      data: {
        userId: targetRequest.requester.id,
        title: "New donation match proposal!",
        message: `A donor wants to match their "${donation.name}" with your request "${targetRequest.name}".`,
        requestId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Match status updated to PENDING",
      donation: updatedDonation,
    });
  } catch (e) {
    console.error("Failed to propose match", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
