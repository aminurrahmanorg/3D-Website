"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Header } from "./Header";

const Footer = dynamic(() => import("./Footer").then((m) => m.Footer));
const WhatsAppFloatingButton = dynamic(() => import("@/components/main/WhatsAppFloatingButton").then((m) => m.WhatsAppFloatingButton));

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const isAdmin =
    pathname?.startsWith("/admin") || pathname?.startsWith("/login");
  const isHome = pathname === "/";
  const isGallery = pathname === "/gallery";
  const hasFullBleedHero = ["/", "/menu", "/about", "/contact", "/gallery"].includes(
    pathname ?? "",
  );

  return (
    <div className={`min-h-screen flex flex-col ${isAdmin ? "" : "storefront-theme"}`}>
      {!isAdmin && <Header />}
      <main
        className={`flex-1 ${
          !isAdmin && !hasFullBleedHero ? "pt-16 lg:pt-[76px]" : ""
        }`}
      >
        {children}
      </main>
      {!isAdmin && !isGallery && <WhatsAppFloatingButton />}
      {!isAdmin && !isGallery && <Footer />}
    </div>
  );
}
// Force Next.js re-evaluation of layout after removing TopBar
