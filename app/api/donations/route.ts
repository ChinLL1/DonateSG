import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { combinedSimilarity } from "@/lib/textSimilarity";

// GET - Fetch all donations (with optional filters)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const donorId = searchParams.get("donorId");

    const where: any = {};
    if (category) where.category = category;
    if (status) where.status = status;
    if (donorId) where.donorId = donorId;

    const donations = await prisma.donation.findMany({
      where,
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

    return NextResponse.json(donations);
  } catch (error) {
    console.error("Error fetching donations:", error);
    return NextResponse.json(
      { error: "Failed to fetch donations" },
      { status: 500 }
    );
  }
}

// POST - Create a new donation
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    // Check if user is a DONOR
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (user?.role !== "DONOR") {
      return NextResponse.json(
        { error: "Only donors can create donations" },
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
    } = body;

    // Validation
    if (!name || !category || !description || !pickupLocation || !quantity) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const donation = await prisma.donation.create({
      data: {
        itemPicture,
        name,
        category,
        description,
        pickupLocation,
        quantity: parseInt(quantity),
        donorId: session.user.id,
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
    });

    // Automatic matching: find open requests in same category and similar text
    try {
      const openRequests = await prisma.request.findMany({
        where: { 
          status: "OPEN", 
          category,
          quantity: { gte: donation.quantity }
        },
        include: {
          requester: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      const matches = openRequests
        .map((r) => ({
          r,
          score: combinedSimilarity(name, description, r.name, r.description),
        }))
        .filter((x) => x.score >= 0) // threshold set to 0 to show all matches
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      if (matches.length > 0) {
        // Create Match records for potential matches with similarity scores
        for (const match of matches) {
          await prisma.match.create({
            data: {
              donationId: donation.id,
              requestId: match.r.id,
              quantityMatched: Math.min(donation.quantity, match.r.quantity),
              similarityScore: match.score, // Store the similarity score
              status: "PENDING",
            },
          });
        }

        // Also notify donor about potential matches
        const donorLines = matches.map((m) => `• ${m.r.name}`).join("\n");
        await prisma.notification.create({
          data: {
            userId: session.user.id,
            title: "Potential matches found!",
            message: `Your donation "${name}" may match these requests:\n${donorLines}`,
            donationId: donation.id,
          },
        });
      }
    } catch (e) {
      console.warn("Notification matching failed:", e);
    }

    return NextResponse.json(donation, { status: 201 });
  } catch (error) {
    console.error("Error creating donation:", error);
    return NextResponse.json(
      { error: "Failed to create donation" },
      { status: 500 }
    );
  }
}
