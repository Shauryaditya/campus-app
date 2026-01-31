import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const postCreateSchema = z.object({
  content: z.string().min(1, "Post cannot be empty"),
  category: z.enum(["GENERAL", "JOBS", "HOUSING", "RIDES", "TUTORING", "SOCIAL", "SHOPPING"]),
  attachmentUrl: z.string().optional(),
  attachmentType: z.string().optional(),
  attachments: z.array(z.object({
    url: z.string(),
    type: z.enum(["IMAGE", "PDF"]),
  })).optional(),
});

// ... GET method
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter"); // "my-school" or "all"
    const category = searchParams.get("category");

    const whereClause: any = {};

    // Filter by School
    if (filter === "my-school") {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { schoolId: true },
      });
      
      if (user?.schoolId) {
        whereClause.schoolId = user.schoolId;
      }
    }

    // Filter by Category
    if (category && category !== "ALL") {
      whereClause.category = category;
    }

    const posts = await prisma.post.findMany({
      where: whereClause,
      include: {
        author: {
          select: {
            id: true,
            name: true,
          },
        },
        school: {
            select: {
                name: true
            }
        },
        attachments: true,
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20, // Limit for now
    });

    return NextResponse.json(posts);
  } catch (error) {
    console.error("[POSTS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}


export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { content, category, attachmentUrl, attachmentType, attachments } = postCreateSchema.parse(body);

    // Fetch user to get schoolId
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { schoolId: true },
    });

    if (!user?.schoolId) {
        return new NextResponse("User has no school assigned", { status: 400 });
    }

    // Handle attachments creation
    // If we have single legacy attachment fields, we can treat them as one attachment
    const attachmentsData = [];
    if (attachments && attachments.length > 0) {
        attachmentsData.push(...attachments);
    } else if (attachmentUrl && attachmentType) {
        attachmentsData.push({ url: attachmentUrl, type: attachmentType });
    }

    const post = await prisma.post.create({
      data: {
        content,
        category,
        authorId: session.user.id,
        schoolId: user.schoolId,
        attachments: {
            create: attachmentsData // Create related attachments
        }
      },
    });

    return NextResponse.json(post);

  } catch (error) {
     if (error instanceof z.ZodError) {
      return new NextResponse("Invalid request data", { status: 400 });
    }
    console.error("[POSTS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
