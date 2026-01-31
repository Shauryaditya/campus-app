
const { PrismaClient } = require("@prisma/client");
const { hash } = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2]; // Get email from command line argument
  const password = process.argv[3] || "Admin@123"; // Default password

  if (!email) {
    console.error("Please provide an email address.");
    console.log("Usage: node prisma/admin-seed.js <email> [password]");
    process.exit(1);
  }

  console.log(`Making ${email} an ADMIN...`);

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    // promote
    const user = await prisma.user.update({
      where: { email },
      data: { role: "ADMIN" },
    });
    console.log(`User ${user.email} is now an ADMIN.`);
  } else {
    // create new
    const passwordHash = await hash(password, 10);
    // Need a dummy school ID or handle it. Admin might not need school.
    // But our schema says schoolId is required.
    // Let's first check if any school exists, if not create one.
    let school = await prisma.school.findFirst();
    if (!school) {
        school = await prisma.school.create({
            data: { name: "System Admin School", emailDomains: [] }
    });
    }

    const user = await prisma.user.create({
      data: {
        name: "Super Admin",
        email,
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
        schoolId: school.id,
        year: 1, // dummy
        isVerified: true
      },
    });
    console.log(`Created new ADMIN user: ${user.email} with password: ${password}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
