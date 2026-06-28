import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  // No adapter needed when using JWT strategy
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.hashedPassword) {
          throw new Error("Invalid credentials");
        }

        const isCorrectPassword = await bcrypt.compare(
          credentials.password,
          user.hashedPassword
        );

        if (!isCorrectPassword) {
          throw new Error("Invalid credentials");
        }

        return user;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session, account }) {
      // console.log("=== JWT Callback ===");
      // console.log("Trigger:", trigger);
      // console.log("User:", user?.id, user?.email);
      // console.log("Account provider:", account?.provider);
      
      // On initial sign in, fetch user from database to get id and role
      if (user && user.email) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            select: { id: true, role: true, email: true },
          });
          
          console.log("DB User found:", dbUser);
          
          if (dbUser) {
            token.id = dbUser.id;
            token.role = dbUser.role || null;
            token.email = dbUser.email;
          }
          
          console.log("Token role set to:", token.role);
        } catch (error) {
          console.error("Error fetching user from DB:", error);
          token.email = user.email;
          token.role = null;
        }
      }
      
      // Handle session update (when user selects role)
      if (trigger === "update" && session) {
        console.log("Session update - new role:", session.role);
        token.role = session.role;
      }
      
      // console.log("Final token:", { id: token.id, role: token.role, email: token.email });
      // console.log("===================\n");
      
      return token;
    },
    async session({ session, token }) {
      // console.log("=== Session Callback ===");
      // console.log("Token:", { id: token.id, role: token.role });
      
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "DONOR" | "REQUESTER" | null;
      }
      
      // console.log("Session user:", session.user);
      // console.log("========================\n");
      
      return session;
    },
    async signIn({ user, account, profile }) {
      // console.log("=== SignIn Callback ===");
      // console.log("User:", user?.id, user?.email);
      // console.log("Account provider:", account?.provider);
      // console.log("Profile:", profile?.email);
      
      // For Google OAuth, ensure user exists in database
      if (account?.provider === "google" && user.email) {
        try {
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email },
          });
          
          if (!existingUser) {
            console.log("Creating new Google user in database");
            await prisma.user.create({
              data: {
                email: user.email,
                name: user.name,
                image: user.image,
                role: null, // Will be set in select-role page
              },
            });
            console.log("New user created successfully");
          } else {
            console.log("Existing user found:", existingUser.id);
          }
        } catch (error) {
          console.error("Error handling Google sign in:", error);
          return false;
        }
      }
      
      // console.log("=======================\n");
      
      // Always allow sign in - we'll handle role selection in middleware
      return true;
    },
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt", // Changed to jwt to support credentials provider
  },
  secret: process.env.NEXTAUTH_SECRET,
};
