import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const schools = await prisma.school.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(schools);
  } catch (error) {
    console.error("[SCHOOLS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, emailDomains } = body;

    if (!name) {
      return new NextResponse("Name is required", { status: 400 });
    }

    // Basic validation for emailDomains if provided
    const domains = emailDomains 
      ? emailDomains.split(",").map((d: string) => d.trim()).filter(Boolean)
      : [];

    const school = await prisma.school.create({
      data: {
        name,
        emailDomains: domains,
      },
    });

    return NextResponse.json(school);
  } catch (error) {
    console.error("[SCHOOLS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
