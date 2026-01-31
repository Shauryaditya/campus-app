
const { PrismaClient } = require("@prisma/client");
const { hash, compare } = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2] || "shauryadityab@gmail.com";
  const newPassword = "12345678";

  console.log(`--- Debugging Admin User: ${email} ---`);

  // 1. Find User
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    console.error(`❌ User not found! Please check the email spelling.`);
    return;
  }

  console.log(`✅ User found. ID: ${user.id}, Role: ${user.role}, Status: ${user.status}`);

  // 2. Force Reset Password
  const passwordHash = await hash(newPassword, 10);
  await prisma.user.update({
    where: { email },
    data: { 
        passwordHash,
        role: "ADMIN" // Ensure role is ADMIN
    },
  });
  console.log(`✅ Password reset to: ${newPassword}`);

  // 3. Verify Hash immediately
  const updatedUser = await prisma.user.findUnique({ where: { email } });
  const isValid = await compare(newPassword, updatedUser.passwordHash);

  if (isValid) {
    console.log("✅ Hash verification SUCCESS. You should be able to log in now.");
  } else {
    console.error("❌ Hash verification FAILED. Something is wrong with bcryptjs or the DB.");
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
