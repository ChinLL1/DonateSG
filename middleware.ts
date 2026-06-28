import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  async function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // console.log("=== Middleware ===");
    // console.log("Path:", path);
    // console.log("Token:", token ? { id: token.id, role: token.role } : "No token");

    // If user is authenticated but has no role and not on select-role page
    if (token && !token.role && path !== "/select-role") {
      console.log("Redirecting to select-role (no role)");
      return NextResponse.redirect(new URL("/select-role", req.url));
    }

    // If user has a role but tries to access select-role page
    if (token?.role && path === "/select-role") {
      const redirectPath = token.role === "DONOR" ? "/donor" : "/requester";
      console.log("Redirecting to", redirectPath, "(already has role)");
      return NextResponse.redirect(new URL(redirectPath, req.url));
    }

    // Protect donor route
    if (path.startsWith("/donor") && token?.role !== "DONOR") {
      console.log("Redirecting to select-role (not a donor)");
      return NextResponse.redirect(new URL("/select-role", req.url));
    }

    // Protect requester route
    if (path.startsWith("/requester") && token?.role !== "REQUESTER") {
      console.log("Redirecting to select-role (not a requester)");
      return NextResponse.redirect(new URL("/select-role", req.url));
    }

    console.log("Allowing access to", path);
    console.log("==================\n");

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/auth/signin",
    },
  }
);

export const config = {
  matcher: ["/donor/:path*", "/requester/:path*", "/select-role"],
};
