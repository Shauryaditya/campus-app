import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { randomInt } from "crypto";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const email = session.user.email;
    const otp = randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP in DB
    // We can either update existing or create new. 
    // For simplicity, let's delete old ones for this user and create new.
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) {
         return new NextResponse("User not found", { status: 404 });
    }

    await prisma.emailOtp.deleteMany({
      where: { userId: user.id }
    });

    await prisma.emailOtp.create({
      data: {
        userId: user.id,
        otp,
        expiresAt,
      }
    });

    // SIMULATE EMAIL SENDING
    console.log("==================================================");
    console.log(`[DEV OTP] For ${email}: ${otp}`);
    console.log("==================================================");

    return NextResponse.json({ success: true, message: "OTP sent" });

  } catch (error) {
    console.error("[OTP_SEND]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
