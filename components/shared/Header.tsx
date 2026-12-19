"use client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_LINKS = [
  { key: "nav.home", href: "/" },
  { key: "nav.menu", href: "/menu" },
  { key: "nav.about", href: "/about" },
  { label: "Gallery", href: "/gallery" },
  { key: "nav.contact", href: "/contact" },
];

export function Header() {
  const { data: storeSettings, isLoading } = useStoreSettings();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t } = useSiteSettings();

  const storeName = storeSettings?.store_name || "Restaurant";
  const storeLogo = storeSettings?.store_logo || "";

  return (
    <header
      className="fixed inset-x-0 top-0 z-[70] w-full bg-gradient-to-b from-[#180b0b]/85 via-[#180b0b]/35 to-transparent text-white"
    >
      <div className="relative mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[76px] lg:px-12">
        <Link href="/" className="relative z-10 flex min-w-0 shrink-0 items-center gap-2">
          {isLoading ? (
            <div className="h-10 w-14 shrink-0 animate-pulse rounded-sm bg-white/10 sm:h-12 sm:w-16" />
          ) : storeLogo ? (
            <div className="relative h-10 w-14 shrink-0 sm:h-12 sm:w-16">
              <Image
                src={storeLogo}
                alt={storeName}
                fill
                sizes="64px"
                loading="eager"
                fetchPriority="high"
                className="object-contain"
              />
            </div>
          ) : (
            <span className="text-sm font-semibold uppercase tracking-[0.3em] text-[#f3d9a1] sm:text-base">
              {storeName}
            </span>
          )}
        </Link>

        <nav
          aria-label="Main navigation"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-5 md:flex xl:gap-9"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300 hover:text-[#f3d9a1] ${
                  active ? "text-[#f3d9a1]" : "text-white/85"
                }`}
              >
                {"label" in link ? link.label : t(link.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/menu"
            className="hidden min-h-10 items-center justify-center border border-[#d6b77a]/70 bg-[#d6b77a] px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#2b0710] transition-all duration-300 hover:border-[#f0d7a1] hover:bg-[#f0d7a1] md:inline-flex"
          >
            {t("product.orderNow")}
          </Link>

          <div className="md:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="border border-white/15 text-white hover:border-[#d6b77a] hover:bg-white/10 hover:text-[#f3d9a1]"
                  aria-label={t("nav.openMenu")}
                >
                  <Menu className="size-6" strokeWidth={2.5} />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[85vw] max-w-xs border-white/10 bg-[#1a060d] text-white"
              >
                <div className="flex flex-col gap-5 pt-8">
                  <div className="flex flex-col gap-5 px-5">
                    {NAV_LINKS.map((link) => (
                      <SheetClose asChild key={link.href}>
                        <Link
                          href={link.href}
                          className="rounded-lg px-2 py-2 text-sm font-semibold uppercase tracking-[0.18em] text-white/85 transition-colors hover:bg-white/5 hover:text-[#f3d9a1]"
                        >
                          {"label" in link ? link.label : t(link.key)}
                        </Link>
                      </SheetClose>
                    ))}
                  </div>
                  <div className="mt-2 flex flex-col gap-4 border-t border-white/10 pt-5">
                    <SheetClose asChild>
                      <Link
                        href="/menu"
                        className="bg-[#d6b77a] px-4 py-3 text-center text-xs font-bold uppercase tracking-[0.2em] text-[#2b0710] hover:bg-[#f0d7a1]"
                      >
                        {t("product.orderNow")}
                      </Link>
                    </SheetClose>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
