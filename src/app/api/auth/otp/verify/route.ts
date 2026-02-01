import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const verifySchema = z.object({
  otp: z.string().length(6),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { otp } = verifySchema.parse(body);

    const user = await prisma.user.findUnique({
       where: { email: session.user.email }
    });

    if (!user) return new NextResponse("User not found", { status: 404 });

    // Verify OTP
    const emailOtp = await prisma.emailOtp.findFirst({
      where: {
        userId: user.id,
        otp,
        expiresAt: { gt: new Date() } // Not expired
      }
    });

    if (!emailOtp) {
      return new NextResponse("Invalid or expired OTP", { status: 400 });
    }

    // Success: Mark Verified
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: true }
      }),
      prisma.emailOtp.delete({
        where: { id: emailOtp.id }
      })
    ]);

    return NextResponse.json({ success: true });

  } catch (error) {
    if (error instanceof z.ZodError) {
       return new NextResponse("Invalid format", { status: 400 });
    }
    console.error("[OTP_VERIFY]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
