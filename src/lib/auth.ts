import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";

export const authOptions: NextAuthOptions = {
  // Use JWT strategy for sessions
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login", // Change this to your login page path
  },
  providers: [
    CredentialsProvider({
      name: "Sign in",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "hello@example.com",
        },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email,
          },
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isPasswordValid = await compare(
          credentials.password,
          user.passwordHash
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id + "",
          email: user.email,
          name: user.name,
          role: user.role,
          emailVerified: user.emailVerified,
          isVerified: user.isVerified,
          status: user.status,
        };
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        // Add other fields if needed in client session, though middleware checks token
      }
      return session;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        return {
          ...token,
          id: user.id,
          role: (user as any).role,
          emailVerified: (user as any).emailVerified,
          isVerified: (user as any).isVerified,
          status: (user as any).status,
        };
      }

      // If user updates session, or if we are checking verification, refresh from DB
      if (trigger === "update" || session?.updateUser || token.emailVerified === false) {
         try {
            const freshUser = await prisma.user.findUnique({ 
              where: { id: token.id as string } 
            });
            
            if (freshUser) {
              token.emailVerified = freshUser.emailVerified;
              token.isVerified = freshUser.isVerified;
              token.status = freshUser.status;
              token.role = freshUser.role;
            }
         } catch (error) {
            console.error("Failed to refresh user token", error);
         }
      }

      return token;
    },
  },
};
