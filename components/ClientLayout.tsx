"use client";

import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  
  // Don't show header on landing page and auth pages (signin, register, select-role)
  const isAuthPage = pathname?.startsWith("/auth") || pathname === "/select-role" || pathname === "/";
  const showHeader = !isAuthPage && status === "authenticated";

  return (
    <>
      {showHeader && <Header session={session} status={status} />}
      {children}
    </>
  );
}
