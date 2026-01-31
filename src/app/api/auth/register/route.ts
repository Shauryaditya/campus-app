import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations/auth";
import { z } from "zod";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password, schoolId, year, studentIdNumber, studentIdFrontUrl } = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { user: null, message: "User with this email already exists" },
        { status: 409 }
      );
    }

    // Verify school exists (optional, but good for error messages - foreign key would fail anyway)
    const school = await prisma.school.findUnique({
      where: { id: schoolId },
    });

    if (!school) {
        return NextResponse.json(
            { user: null, message: "Invalid School ID selected" },
            { status: 400 }
        );
    }

    const hashedPassword = await hash(password, 10);

    // Use transaction to create user and verification record
    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash: hashedPassword,
          schoolId,
          year,
        },
      });

      await tx.verification.create({
        data: {
          userId: user.id,
          studentIdNumber,
          studentIdFrontUrl,
          status: "REVIEW_PENDING", // Automatically set to pending review
        },
      });

      return user;
    });

    // Remove password from response
    const { passwordHash: _, ...rest } = newUser;

    return NextResponse.json(
      { user: rest, message: "User created successfully" },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { user: null, message: "Invalid request data", errors: error.errors },
        { status: 400 }
      );
    }

    console.error("Registration error:", error);
    return NextResponse.json(
      { user: null, message: "Something went wrong" },
      { status: 500 }
    );
  }
}
