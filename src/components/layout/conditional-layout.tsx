"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    // Admin routes have their own layout, no header/footer
    return <>{children}</>;
  }

  // Regular routes get header and footer
  return (
    <>
      <Header />
      <main className="mx-auto relative">{children}</main>
      <Footer />
    </>
  );
} 