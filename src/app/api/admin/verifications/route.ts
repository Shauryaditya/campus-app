import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const actionSchema = z.object({
  userId: z.string().uuid(),
  action: z.enum(["APPROVE", "REJECT"]),
  reason: z.string().optional(),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== "ADMIN") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const pendingVerifications = await prisma.verification.findMany({
      where: {
        status: "REVIEW_PENDING",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            year: true,
            school: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json(pendingVerifications);
  } catch (error) {
    console.error("[ADMIN_VERIFICATIONS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { userId, action, reason } = actionSchema.parse(body);

    const updated = await prisma.$transaction(async (tx) => {
      // Update Verification
      const verification = await tx.verification.update({
        where: { userId },
        data: {
          status: action === "APPROVE" ? "APPROVED" : "REJECTED",
          reviewedBy: session.user.id,
          reviewedAt: new Date(),
          rejectionReason: reason,
        },
      });

      // Update User Status
      await tx.user.update({
        where: { id: userId },
        data: {
          status: action === "APPROVE" ? "ACTIVE" : "REJECTED",
          isVerified: action === "APPROVE",
        },
      });

      return verification;
    });

    return NextResponse.json(updated);

  } catch (error) {
    if (error instanceof z.ZodError) {
      return new NextResponse("Invalid request data", { status: 400 });
    }
    console.error("[ADMIN_VERIFICATIONS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
