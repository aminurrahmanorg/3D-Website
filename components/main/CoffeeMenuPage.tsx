"use client";
import { useCategories } from "@/hooks/useShopData";
import type { Product } from "@/hooks/useShopData";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Leaf,
  Plus,
  Search,
  ShoppingCart,
  Star,
  SlidersHorizontal,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { CoffeeProductModal, ModalProduct } from "./products/CoffeeProductModal";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { ShopStoryBanner } from "./home/ShopStoryBanner";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

interface MenuProductsResponse {
  products: (Product & { category: Product["category"] | null })[];
  totalCount: number;
  hasMore: boolean;
}

export default function CoffeeMenuPage() {
  const { t, formatCurrency } = useSiteSettings();
  const { addItem } = useCart();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<ModalProduct | null>(
    null,
  );
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setDebouncedSearchQuery(searchQuery.trim()),
      300,
    );
    return () => window.clearTimeout(timeoutId);
  }, [searchQuery]);

  const menuProductsQuery = useInfiniteQuery({
    queryKey: [
      "menu_products",
      selectedCategoryId,
      debouncedSearchQuery,
      sortBy,
    ],
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        sortBy,
      });
      if (selectedCategoryId !== "all") {
        params.set("categoryId", selectedCategoryId);
      }
      if (debouncedSearchQuery) {
        params.set("search", debouncedSearchQuery);
      }

      const response = await fetch(`/api/menu-products?${params}`, { signal });
      if (!response.ok) {
        throw new Error(`Menu products request failed (${response.status})`);
      }
      return (await response.json()) as MenuProductsResponse;
    },
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
  });

  const products = useMemo(
    () => menuProductsQuery.data?.pages.flatMap((page) => page.products) ?? [],
    [menuProductsQuery.data],
  );
  const totalCount = menuProductsQuery.data?.pages[0]?.totalCount ?? 0;
  const heroImages = useMemo(
    () =>
      products
        .flatMap((product) => {
          const image = Array.isArray(product.images) ? product.images[0] : null;
          return image ? [{ id: product.id, src: image }] : [];
        })
        .slice(0, 3),
    [products],
  );
  const productGridClass =
    products.length === 1
      ? "mx-auto grid max-w-md grid-cols-1"
      : products.length === 2
        ? "mx-auto grid max-w-5xl grid-cols-1 sm:grid-cols-2"
        : products.length === 3
          ? "mx-auto grid max-w-6xl grid-cols-2 lg:grid-cols-3"
          : "grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4";

  const handleAddToCart = (product: Product, image: string) => {
    if (product.has_variants) {
      setSelectedProduct(product);
      return;
    }

    if (product.stock <= 0) return;

    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      salePrice: product.sale_price || undefined,
      image,
      quantity: 1,
      stock: product.stock,
    });

    toast.success(t("product.addedToCart") || "Product added to cart", {
      description: `1x ${product.name}`,
    });
  };

  return (
        <div className="min-h-screen overflow-x-clip bg-brand-cream pb-16 text-brand-forest">
          <section className="menu-hero relative isolate overflow-hidden bg-brand-forest-deep text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                "radial-gradient(ellipse at 80% 45%, rgba(230,189,119,0.16), transparent 40%), linear-gradient(120deg, #1b050b 0%, #3b0814 55%, #2b0710 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(240,220,168,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(240,220,168,0.035) 1px, transparent 1px)",
                backgroundSize: "72px 72px",
              }}
            />
            <div className="relative mx-auto max-w-[1440px] px-4 pb-5 pt-[76px] sm:px-8 sm:pb-6 sm:pt-[88px] lg:px-12 lg:pt-[94px]">
              <div className="relative isolate grid min-h-[290px] grid-cols-[1.15fr_0.85fr] overflow-hidden rounded-[24px] shadow-[0_24px_70px_rgba(0,0,0,0.25)] sm:min-h-[320px] lg:grid-cols-[1.05fr_0.95fr]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(125deg,#4a0a17_0%,#2b0710_56%,#1b050b_100%)]"
                />
                <div className="menu-hero-copy relative z-10 flex min-w-0 flex-col items-start justify-center p-4 sm:p-7 lg:p-8">
                  <div className="mb-3 flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.2em] text-[#ffe3a2] sm:mb-4 sm:text-[10px]">
                    <span className="h-px w-5 bg-[#ffe3a2]" />
                    {t("coffee.menu.eyebrow")}
                    <span className="text-white/50">/</span>
                    <span className="hidden text-white/70 sm:inline">
                      Freshly prepared
                    </span>
                  </div>
                  <h1 className="max-w-xl text-[clamp(1.65rem,5.2vw,3.6rem)] font-black uppercase leading-[0.9] tracking-[-0.065em] text-[#fff8ed]">
                    {t("coffee.menu.title")}
                  </h1>
                  <p className="mt-3 max-w-md text-[10px] leading-4 text-white/80 sm:mt-4 sm:text-sm sm:leading-6">
                    Freshly prepared favorites, thoughtful ingredients, and flavors
                    made to be shared.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-5 sm:gap-5">
                    <a
                      href="#menu-list"
                      className="group inline-flex min-h-9 items-center gap-2 rounded-full bg-[#f3d18a] px-4 py-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#2b0710] shadow-[0_10px_24px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffe6af] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2b0710] sm:min-h-11 sm:px-5 sm:text-[10px]"
                    >
                      {t("coffee.menu.explore")}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </a>
                    <span className="hidden items-center gap-2 text-[10px] font-medium text-white/75 sm:inline-flex">
                      <Leaf
                        className="h-3.5 w-3.5 text-[#f3d18a]"
                        aria-hidden="true"
                      />
                      Thoughtfully made, always
                    </span>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="relative flex min-h-[290px] items-center justify-center overflow-hidden bg-brand-cream-soft sm:min-h-[320px]"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_55%_45%,rgba(255,255,255,0.88),transparent_58%),linear-gradient(135deg,#fbf8ef,#ede0cc)]" />
                  <div className="absolute -right-10 top-1/2 h-52 w-52 -translate-y-1/2 rounded-full border border-[#a51924]/10 sm:h-72 sm:w-72" />
                  <div className="absolute -right-2 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full border border-[#a51924]/10 sm:h-56 sm:w-56" />
                  <div className="relative aspect-square w-[84%] max-w-[260px] sm:max-w-[290px]">
                    <div className="menu-hero-orbit absolute inset-0 rounded-full border border-dashed border-[#a51924]/20" />
                    <div className="absolute inset-[9%] rounded-full border border-[#a51924]/15 bg-[radial-gradient(circle_at_35%_25%,#fff9ee,#e6d3b8_74%,#c7a677)] shadow-[0_18px_42px_rgba(68,16,24,0.2),inset_0_0_0_7px_rgba(255,255,255,0.35)]" />
                    <div className="absolute inset-[19%] rounded-full border border-[#8c6341]/30 bg-[radial-gradient(circle_at_50%_35%,#42131b,#1b050b_78%)]" />
                    {heroImages[0] ? (
                      <Image
                        src={heroImages[0].src}
                        alt=""
                        aria-hidden="true"
                        width={520}
                        height={520}
                        loading="eager"
                        sizes="(max-width: 640px) 140px, 260px"
                        className="absolute inset-[4%] z-10 h-[92%] w-[92%] object-contain drop-shadow-[0_12px_18px_rgba(25,4,8,0.38)]"
                      />
                    ) : (
                      <div className="absolute inset-[19%] flex items-center justify-center text-[#f3d18a]">
                        <UtensilsCrossed className="h-[25%] w-[25%] stroke-[0.8]" />
                      </div>
                    )}
                    {heroImages.slice(1).map((image, index) => (
                      <div
                        key={image.id}
                        className={`absolute z-20 grid h-[25%] w-[25%] place-items-center overflow-hidden rounded-full border border-white/80 bg-white/80 p-1 shadow-[0_8px_20px_rgba(60,12,18,0.18)] backdrop-blur-sm ${index === 0 ? "left-0 top-[12%]" : "bottom-[10%] right-0"
                          }`}
                      >
                        <Image
                          src={image.src}
                          alt=""
                          aria-hidden="true"
                          width={140}
                          height={140}
                          loading="lazy"
                          sizes="72px"
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ))}
                    <span className="absolute -right-2 top-[18%] flex h-2.5 w-2.5 rounded-full bg-[#b51f2b] shadow-[0_0_18px_rgba(181,31,43,0.45)]" />
                    <span className="absolute bottom-[17%] left-[6%] flex h-2 w-2 rounded-full bg-[#d1a85d] shadow-[0_0_16px_rgba(209,168,93,0.6)]" />
                  </div>
                    <span className="absolute bottom-4 right-4 hidden rounded-full bg-brand-forest px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.16em] text-brand-gold shadow-lg sm:block">
                      Made to share
                    </span>
                </div>
              </div>
            </div>
          </section>

          <section
            id="menu-list"
            className="relative isolate scroll-mt-24 bg-brand-cream px-4 pb-14 pt-14 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-28 top-8 -z-10 h-80 w-80 rounded-full border border-[#dfbd78]/20 sm:h-96 sm:w-96"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 top-16 -z-10 h-56 w-56 rounded-full border border-[#5b0d1b]/[0.06] sm:h-72 sm:w-72"
            />

            <div className="relative mx-auto max-w-7xl">
              <div className="mx-auto max-w-2xl text-center">
                <p className="mb-3 inline-flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#a77c38]">
                  <span className="h-px w-7 bg-[#a77c38]" />
                  {t("coffee.menu.eyebrow")}
                  <span className="h-px w-7 bg-[#a77c38]" />
                </p>
                  <h2 className="font-serif text-3xl font-bold leading-tight tracking-tight text-brand-forest sm:text-4xl lg:text-5xl">
                    Our Tasty <span className="text-brand-gold-dark">Foods</span>
                  </h2>
                  <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#746365] sm:text-base">
                    Freshly prepared favorites, thoughtful ingredients, and flavors
                    made to be shared.
                  </p>
              </div>

              <div
                aria-label={t("coffee.menu.categoriesLabel")}
                className="mt-7 flex flex-wrap items-center justify-center gap-2"
                role="group"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId("all")}
                  aria-pressed={selectedCategoryId === "all"}
                  className={`menu-category-chip rounded-full border px-4 py-2 text-xs font-semibold transition-all ${selectedCategoryId === "all"
                    ? "border-[#b51f2b] bg-[#b51f2b] text-white shadow-md shadow-[#b51f2b]/20"
                    : "border-[#e8dfe0] bg-white text-[#655557] hover:border-[#b51f2b]/40 hover:text-[#a51924]"
                    }`}
                >
                  {t("coffee.menu.all")}
                </button>
                {!categoriesLoading &&
                  categories.map((category, index) => {
                    const isActive = selectedCategoryId === category.id;
                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(category.id)}
                        aria-pressed={isActive}
                        style={{
                          animationDelay: `${Math.min(index + 1, 8) * 55}ms`,
                        }}
                        className={`menu-category-chip rounded-full border px-4 py-2 text-xs font-semibold transition-all ${isActive
                          ? "border-[#b51f2b] bg-[#b51f2b] text-white shadow-md shadow-[#b51f2b]/20"
                          : "border-[#e8dfe0] bg-white text-[#655557] hover:border-[#b51f2b]/40 hover:text-[#a51924]"
                          }`}
                      >
                        {category.name}
                      </button>
                    );
                  })}
              </div>

              <div className="mb-6 mt-8 flex flex-col gap-3 border-b border-[#e8dfe0] pb-4 sm:flex-row sm:items-center sm:justify-between">
                <p
                  aria-live="polite"
                  className="text-xs font-medium text-[#746365]"
                >
                  {menuProductsQuery.isLoading
                    ? t("coffee.products.loading")
                    : t("coffee.menu.showing")
                      .replace("{{visible}}", String(products.length))
                      .replace("{{total}}", String(totalCount))}
                </p>
                <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
                  <label className="relative block min-w-0 flex-1 sm:w-64 sm:flex-none">
                    <span className="sr-only">{t("shop.searchPlaceholder")}</span>
                    <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c7376]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder={t("shop.searchPlaceholder")}
                      className="h-10 w-full rounded-full border border-[#e8dfe0] bg-white ps-10 pe-4 text-xs text-[#3a0711] outline-none transition-colors placeholder:text-[#8c7c7d]/65 focus:border-[#b51f2b]/50 focus:ring-2 focus:ring-[#b51f2b]/10 sm:text-sm"
                    />
                  </label>

                  <label className="relative flex h-10 min-w-0 items-center gap-2 rounded-full border border-[#e8dfe0] bg-white px-4 transition-colors focus-within:border-[#b51f2b]/50 focus-within:ring-2 focus-within:ring-[#b51f2b]/10 sm:w-[190px]">
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#9c7376]" />
                    <span className="sr-only">{t("coffee.menu.sortLabel")}</span>
                    <select
                      value={sortBy}
                      onChange={(event) =>
                        setSortBy(
                          event.target.value as "default" | "price-asc" | "price-desc",
                        )
                      }
                      className="w-full cursor-pointer appearance-none bg-transparent text-xs font-semibold text-[#3a0711] outline-none"
                    >
                      <option value="default">{t("coffee.menu.featured")}</option>
                      <option value="price-asc">{t("coffee.menu.priceLowToHigh")}</option>
                      <option value="price-desc">{t("coffee.menu.priceHighToLow")}</option>
                    </select>
                    <ChevronDown className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#8c7c7d]" />
                  </label>
                </div>
              </div>

              {menuProductsQuery.isLoading ? (
                <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {Array.from({ length: 8 }, (_, index) => (
                    <div
                      key={index}
                      className="overflow-hidden rounded-2xl border border-[#eee2e2] bg-white p-2 shadow-sm"
                    >
                      <div className="aspect-square animate-pulse rounded-xl bg-[#f7f1f1]" />
                      <div className="space-y-3 p-2 pt-4">
                        <div className="mx-auto h-3 w-1/3 animate-pulse rounded bg-[#eee2e2]" />
                        <div className="mx-auto h-4 w-3/4 animate-pulse rounded bg-[#eee2e2]" />
                        <div className="mt-5 h-8 animate-pulse rounded-full bg-[#f7f1f1]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : menuProductsQuery.isError && products.length === 0 ? (
                <div className="mx-auto max-w-3xl rounded-3xl border border-[#eee2e2] bg-white px-6 py-16 text-center shadow-[0_24px_70px_rgba(45,5,14,0.08)] sm:px-12">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff0f0] text-[#b51f2b]">
                    <UtensilsCrossed className="h-6 w-6" />
                  </span>
                  <p role="alert" className="mt-4 font-medium text-[#746365]">
                    {t("coffee.menu.loadError")}
                  </p>
                  <button
                    type="button"
                    onClick={() => void menuProductsQuery.refetch()}
                    className="mt-5 rounded-full bg-[#b51f2b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#961922]"
                  >
                    {t("common.retry")}
                  </button>
                </div>
              ) : products.length === 0 ? (
                <div className="relative isolate mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#eee2e2] bg-white px-6 py-16 text-center shadow-[0_24px_70px_rgba(45,5,14,0.07)] sm:px-12">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-20 -z-10 h-64 w-64 rounded-full border border-[#b51f2b]/10"
                  />
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff0f0] text-[#b51f2b]">
                    <Search className="h-6 w-6" />
                  </span>
                  <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#a77c38]">
                    {t("coffee.menu.eyebrow")}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-[#310a12] sm:text-3xl">
                    {t("coffee.menu.noItems")}
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#765b5f]">
                    Try a different search or browse another category to discover
                    something delicious.
                  </p>
                  {(searchQuery || selectedCategoryId !== "all") && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategoryId("all");
                      }}
                      className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-[#e8dfe0] px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#3a0711] transition-colors hover:bg-[#fff0f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b51f2b]"
                    >
                      Show all dishes
                    </button>
                  )}
                </div>
              ) : (
                <div>
                  <div className={`${productGridClass} gap-4 sm:gap-5 lg:gap-6`}>
                    {products.map((product, index) => {
                      const imageUrl =
                        (Array.isArray(product.images) && product.images[0]) ||
                        "/placeholder.png";
                      const displayPrice =
                        product.sale_price && product.sale_price < product.price
                          ? product.sale_price
                          : product.price;
                      const productName = product.name;
                      const hasDiscount =
                        product.sale_price != null &&
                        product.sale_price > 0 &&
                        product.sale_price < product.price;
                      const discountPercent =
                        hasDiscount && product.price > 0
                          ? Math.round(
                            ((product.price - (product.sale_price ?? product.price)) /
                              product.price) *
                            100,
                          )
                          : 0;
                      const rating =
                        typeof product.rating === "number" && product.rating > 0
                          ? product.rating
                          : null;
                      const isOutOfStock = product.stock <= 0;

                      return (
                        <article
                          key={product.id}
                          style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
                          className="menu-product-card group flex h-full flex-col rounded-3xl border border-brand-forest/10 bg-white p-2.5 shadow-[0_10px_28px_rgba(43,7,16,0.06)] transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-gold/60 hover:shadow-[0_22px_44px_rgba(43,7,16,0.14)] sm:p-3"
                        >
                          <button
                            type="button"
                            aria-label={`${t("coffee.products.viewDetails")} ${productName}`}
                            onClick={() => setSelectedProduct(product)}
                            className="relative block aspect-square w-full overflow-hidden rounded-2xl bg-brand-cream-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                          >
                            <Image
                              src={imageUrl}
                              alt={productName}
                              width={800}
                              height={800}
                              loading="lazy"
                              sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 23vw"
                              className="h-full w-full object-contain p-3 drop-shadow-[0_18px_24px_rgba(43,7,16,0.22)] transition-all duration-500 group-hover:-translate-y-1 group-hover:scale-105 sm:p-4"
                            />
                            <div className="absolute start-2 top-2 flex flex-wrap gap-1.5 sm:start-3 sm:top-3">
                              {hasDiscount && (
                                <span className="rounded-md bg-[#b51f2b] px-2 py-1 text-[9px] font-bold text-white shadow-sm sm:text-[10px]">
                                  -{discountPercent}%
                                </span>
                              )}
                              {product.is_best_seller && (
                                <span className="rounded-md bg-[#fff0f0] px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[#a51924] shadow-sm sm:text-[10px]">
                                  {t("coffee.products.favorite")}
                                </span>
                              )}
                              {product.is_new && (
                                <span className="rounded-md bg-[#fff4d8] px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[#8a6424] shadow-sm sm:text-[10px]">
                                  {t("coffee.products.new")}
                                </span>
                              )}
                              {product.is_offer && (
                                <span className="rounded-md bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[#a51924] shadow-sm sm:text-[10px]">
                                  {t("coffee.products.offer")}
                                </span>
                              )}
                            </div>
                            <span className="absolute bottom-2 end-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#b51f2b] opacity-0 shadow-sm transition-opacity duration-300 group-hover:opacity-100 sm:bottom-3 sm:end-3">
                              <ArrowUpRight className="h-4 w-4" />
                            </span>
                          </button>

                          <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3 text-center sm:px-2">
                            {product.category?.name && (
                              <span className="mb-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#9c7376]">
                                {product.category.name}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="mx-auto line-clamp-1 max-w-full text-sm font-bold text-[#35282a] transition-colors hover:text-[#b51f2b] focus-visible:outline-none focus-visible:underline sm:text-base"
                            >
                              {productName}
                            </button>
                            {rating !== null && (
                              <div
                                className="mt-1.5 flex items-center justify-center gap-1"
                                aria-label={`Rated ${rating.toFixed(1)} out of 5`}
                              >
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      aria-hidden="true"
                                      className={`h-3 w-3 ${star <= Math.round(rating)
                                        ? "fill-amber-400 text-amber-400"
                                        : "fill-[#eee8e8] text-[#eee8e8]"
                                        }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-[10px] font-semibold text-[#827476]">
                                  {rating.toFixed(1)}
                                </span>
                              </div>
                            )}
                            {product.short_description && (
                              <p className="mt-1 line-clamp-1 text-[10px] leading-4 text-[#827476] sm:text-xs">
                                {product.short_description}
                              </p>
                            )}

                            <div className="mt-auto flex items-center justify-center gap-2 pt-2">
                                <span className="text-sm font-bold text-brand-forest sm:text-base">
                                  {formatCurrency(displayPrice)}
                                </span>
                                {hasDiscount && (
                                  <span className="text-[10px] text-[#9b8e90] line-through">
                                    {formatCurrency(product.price)}
                                  </span>
                                )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleAddToCart(product, imageUrl)}
                              disabled={isOutOfStock}
                              className="mt-2 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-brand-forest px-3 py-2 text-[9px] font-bold text-brand-gold shadow-sm transition-all hover:bg-brand-forest-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-brand-muted/40 disabled:text-white sm:text-[10px]"
                            >
                              {isOutOfStock ? (
                                t("product.outOfStock")
                              ) : (
                                <>
                                  <ShoppingCart className="h-3.5 w-3.5" />
                                  Add to Cart
                                  <Plus className="h-3 w-3" />
                                </>
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {menuProductsQuery.isError && (
                    <p role="alert" className="mt-5 text-center text-sm text-red-700">
                      {t("coffee.menu.loadError")}
                    </p>
                  )}

                  {menuProductsQuery.hasNextPage && (
                    <div className="mt-8 flex justify-center">
                      <button
                        type="button"
                        onClick={() => void menuProductsQuery.fetchNextPage()}
                        disabled={menuProductsQuery.isFetchingNextPage}
                        className="group inline-flex items-center gap-2 rounded-full bg-[#b51f2b] px-6 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#961922] disabled:cursor-wait disabled:opacity-60"
                      >
                        {menuProductsQuery.isFetchingNextPage
                          ? t("common.loading")
                          : menuProductsQuery.isError
                            ? t("common.retry")
                            : t("coffee.menu.loadMore")}
                        <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
            <ShopStoryBanner />
          </div>

          <CoffeeProductModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
          />
        </div>
        );
}
