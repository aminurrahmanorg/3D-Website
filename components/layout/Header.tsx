"use client";

import { useStoreSettings } from "@/hooks/useStoreSettings";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const navigation = [
  { label: "Home", href: "#home" },
  { label: "Menu", href: "/menu" },
  { label: "About", href: "/about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const { data: storeSettings } = useStoreSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const storeName = storeSettings?.store_name || "Sushi House";
  const storeLogo = storeSettings?.store_logo || "";

  return (
    <header className="fixed inset-x-0 top-0 z-[70] bg-gradient-to-b from-[#180b0b]/85 via-[#180b0b]/35 to-transparent text-white">
      <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:h-[76px] lg:px-12">
        <Link
          href="/"
          className="relative z-10 flex min-w-0 shrink-0 items-center gap-3"
          aria-label={`${storeName} home`}
        >
          {storeLogo ? (
            <span className="relative block h-10 w-14 sm:h-12 sm:w-16">
              <Image
                src={storeLogo}
                alt=""
                fill
                loading="eager"
                fetchPriority="high"
                sizes="64px"
                className="object-contain"
              />
            </span>
          ) : (
            <span className="text-sm font-semibold uppercase tracking-[0.3em] text-[#f3d9a1] sm:text-base">
              {storeName}
            </span>
          )}
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-5 md:flex xl:gap-9"
        >
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80 transition-colors duration-300 hover:text-[#f3d9a1]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/menu"
            className="hidden min-h-10 items-center justify-center border border-[#d6b77a]/70 bg-[#d6b77a] px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#111b17] transition-all duration-300 hover:border-[#f0d7a1] hover:bg-[#f0d7a1] md:inline-flex"
          >
            Order now
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="home-mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="relative z-10 inline-flex h-10 w-10 items-center justify-center border border-white/15 text-white transition-colors hover:border-[#d6b77a] hover:text-[#f3d9a1] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        id="home-mobile-navigation"
        className={`absolute inset-x-0 top-full border-b border-white/10 bg-[#1a060d]/95 px-5 pb-6 pt-3 backdrop-blur-xl transition-[opacity,transform,visibility] duration-300 md:hidden ${
          menuOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0"
        }`}
        aria-hidden={!menuOpen}
      >
        <nav aria-label="Mobile navigation" className="flex flex-col">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className="border-b border-white/10 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white/80 transition-colors hover:text-[#f3d9a1]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/menu"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="mt-5 inline-flex min-h-11 items-center justify-center bg-[#d6b77a] px-5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#111b17]"
          >
            Order now
          </Link>
        </nav>
      </div>
    </header>
  );
}
