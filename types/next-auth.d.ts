import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string;
      image?: string;
      role?: "DONOR" | "REQUESTER" | null;
    };
  }

  interface User {
    role?: "DONOR" | "REQUESTER" | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role?: "DONOR" | "REQUESTER" | null;
  }
}
