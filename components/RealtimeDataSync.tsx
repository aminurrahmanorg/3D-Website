"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";

const TABLE_QUERY_KEYS: Record<string, readonly (readonly unknown[])[]> = {
  orders: [["orders"], ["order"], ["admin-order-notifications"]],
  products: [
    ["products"],
    ["filtered_products"],
    ["product"],
    ["category_product_counts"],
    ["menu_products"],
  ],
  categories: [
    ["categories"],
    ["category"],
    ["category_product_counts"],
    ["products"],
    ["filtered_products"],
    ["menu_products"],
  ],
  slider_slides: [["slider_slides"]],
  reviews: [["reviews"], ["all_reviews"], ["product_reviews"]],
  store_settings: [["store-settings"], ["store_settings"]],
  homepage_templates: [["homepage-templates"], ["homepage-sections"]],
  homepage_sections: [["homepage-sections"]],
  homepage_banners: [["homepage-banners"]],
};

const supabase = createClient();

export function RealtimeDataSync() {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const router = useRouter();
  const pathnameRef = useRef(pathname);
  const homepageRefreshTimer = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  useEffect(() => {
    pathnameRef.current = pathname;
    if (pathname !== "/" && homepageRefreshTimer.current) {
      clearTimeout(homepageRefreshTimer.current);
      homepageRefreshTimer.current = null;
    }
  }, [pathname]);

  useEffect(() => {
    const channel = supabase.channel("store-data-realtime-sync");

    Object.entries(TABLE_QUERY_KEYS).forEach(([table, queryKeys]) => {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => {
          queryKeys.forEach((queryKey) => {
            void queryClient.invalidateQueries({ queryKey: [...queryKey] });
          });

          if (
            pathnameRef.current === "/" &&
            ["homepage_sections", "homepage_templates", "slider_slides"].includes(
              table,
            )
          ) {
            if (homepageRefreshTimer.current) {
              clearTimeout(homepageRefreshTimer.current);
            }
            homepageRefreshTimer.current = setTimeout(() => {
              homepageRefreshTimer.current = null;
              if (pathnameRef.current === "/") router.refresh();
            }, 180);
          }
        },
      );
    });

    channel.subscribe((status, error) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.error("Store data realtime subscription failed:", error);
      }
    });

    return () => {
      if (homepageRefreshTimer.current) {
        clearTimeout(homepageRefreshTimer.current);
        homepageRefreshTimer.current = null;
      }
      void supabase.removeChannel(channel);
    };
  }, [queryClient, router]);

  return null;
}
