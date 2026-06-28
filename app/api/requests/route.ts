import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { combinedSimilarity } from "@/lib/textSimilarity";

// GET - Fetch all requests (with optional filters)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const requesterId = searchParams.get("requesterId");

    const where: any = {};
    if (category) where.category = category;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (requesterId) where.requesterId = requesterId;

    const requests = await prisma.request.findMany({
      where,
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: [
        { priority: "desc" }, // Sort by priority first (URGENT first)
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json(requests);
  } catch (error) {
    console.error("Error fetching requests:", error);
    return NextResponse.json(
      { error: "Failed to fetch requests" },
      { status: 500 }
    );
  }
}

// POST - Create a new request
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    // Check if user is a REQUESTER
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (user?.role !== "REQUESTER") {
      return NextResponse.json(
        { error: "Only requesters can create requests" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      itemPicture,
      name,
      category,
      description,
      pickupLocation,
      quantity,
      priority,
    } = body;

    // Validation
    if (!name || !category || !description || !pickupLocation || !quantity) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newRequest = await prisma.request.create({
      data: {
        itemPicture,
        name,
        category,
        description,
        pickupLocation,
        quantity: parseInt(quantity),
        priority: priority || "MEDIUM",
        requesterId: session.user.id,
      },
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Automatic matching: find open donations and notify donors
    try {
      const openDonations = await prisma.donation.findMany({
        where: { 
          status: "OPEN", 
          category,
          quantity: { lte: newRequest.quantity }
        },
        include: {
          donor: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      const matches = openDonations
        .map((d) => ({
          d,
          score: combinedSimilarity(name, description, d.name, d.description),
        }))
        .filter((x) => x.score >= 0) // threshold set to 0 to show all matches
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      // Create Match records and notify each donor about the new matching request
      if (matches.length > 0) {
        for (const match of matches) {
          // Create Match record with similarity score
          await prisma.match.create({
            data: {
              donationId: match.d.id,
              requestId: newRequest.id,
              quantityMatched: Math.min(match.d.quantity, newRequest.quantity),
              similarityScore: match.score, // Store the similarity score
              status: "PENDING",
            },
          });

          // Send notification to donor
          await prisma.notification.create({
            data: {
              userId: match.d.donor.id,
              title: "New matching request posted!",
              message: `A new request "${name}" matches your donation "${match.d.name}". Check your donation matches to see details.`,
              donationId: match.d.id,
              requestId: newRequest.id,
            },
          });
        }
      }
    } catch (e) {
      console.warn("Notification matching failed:", e);
    }
    
    return NextResponse.json(newRequest, { status: 201 });
  } catch (error) {
    console.error("Error creating request:", error);
    return NextResponse.json(
      { error: "Failed to create request" },
      { status: 500 }
    );
  }
}
