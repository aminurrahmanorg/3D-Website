"use client";

import { useStoreSettings } from "@/hooks/useStoreSettings";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { RevealSection } from "@/components/main/home/RevealSection";
import {
  ArrowRight,
  Award,
  ChevronRight,
  Coffee,
  Flame,
  HeartHandshake,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";

const VALUE_ICONS = [Coffee, Flame, HeartHandshake, Sparkles];

const DEFAULT_VALUES = [
  {
    title: "pages.about.value1Title",
    text: "pages.about.value1Text",
  },
  {
    title: "pages.about.value2Title",
    text: "pages.about.value2Text",
  },
  {
    title: "pages.about.value3Title",
    text: "pages.about.value3Text",
  },
  {
    title: "pages.about.value4Title",
    text: "pages.about.value4Text",
  },
];

const DEFAULT_STATS = [
  { value: "15+", label: "pages.about.stat1" },
  { value: "100%", label: "pages.about.stat2" },
  { value: "4.9", label: "pages.about.stat3" },
  { value: "7 Days", label: "pages.about.stat4" },
];

const ROASTING_PILLARS = [
  {
    step: "01",
    title: "pages.about.roast1Title",
    text: "pages.about.roast1Text",
  },
  {
    step: "02",
    title: "pages.about.roast2Title",
    text: "pages.about.roast2Text",
  },
  {
    step: "03",
    title: "pages.about.roast3Title",
    text: "pages.about.roast3Text",
  },
];

export default function AboutPage() {
  const { data: s, isLoading } = useStoreSettings();
  const { t } = useSiteSettings();

  const heroTitle = s?.about_hero_title || t("pages.about.defaultHeroTitle");
  const heroImage =
    s?.about_hero_image ||
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1920&q=80";
  const storyTitle = s?.about_story_title || t("pages.about.defaultStoryTitle");
  const storyImage =
    s?.about_story_image ||
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80";

  const storyP1 = s?.about_story_p1 || t("pages.about.storyParagraph1");
  const storyP2 = s?.about_story_p2 || t("pages.about.storyParagraph2");

  const customValues = [1, 2, 3, 4].map((i) => ({
    title: (s as Record<string, string> | undefined)?.[`about_value_${i}_title`] || "",
    text: (s as Record<string, string> | undefined)?.[`about_value_${i}_text`] || "",
  }));
  const hasCustomValues = customValues.some((v) => v.title || v.text);
  const values = (hasCustomValues ? customValues : DEFAULT_VALUES).map((v, i) => ({
    ...v,
    title: hasCustomValues ? v.title : t(v.title),
    text: hasCustomValues ? v.text : t(v.text),
    Icon: VALUE_ICONS[i],
  }));

  const customStats = [1, 2, 3, 4].map((i) => ({
    value: (s as Record<string, string> | undefined)?.[`about_stat_${i}_value`] || "",
    label: (s as Record<string, string> | undefined)?.[`about_stat_${i}_label`] || "",
  }));
  const hasCustomStats = customStats.some((st) => st.value || st.label);
  const stats = hasCustomStats
    ? customStats
    : DEFAULT_STATS.map((stat) => ({ ...stat, label: t(stat.label) }));

  if (isLoading) {
    return (
      <div className="min-h-[70vh] pt-28 flex flex-col items-center justify-center bg-brand-cream">
        <div className="w-11 h-11 border-4 border-brand-forest border-t-brand-gold rounded-full animate-spin" />
        <p className="mt-4 text-sm text-brand-muted font-medium">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden bg-brand-cream text-brand-forest">
      {/* 1. 3D Orbital Stage Hero */}
      <RevealSection>
        <section
          className="relative isolate overflow-hidden bg-brand-forest-deep text-white"
          style={{
            background:
              "radial-gradient(ellipse at 72% 45%, rgba(181,31,43,0.32), transparent 52%), linear-gradient(135deg, #1b050b 0%, #4a0a17 50%, #22040c 100%)",
          }}
        >
          {/* Giant Background Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-16 z-0 select-none text-center text-[clamp(4.5rem,16vw,14rem)] font-black uppercase leading-none tracking-[-0.06em] text-white/[0.035]"
          >
            OUR CRAFT
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(244,215,161,0.28) 0.8px, transparent 1px)",
              backgroundSize: "56px 56px",
            }}
          />

          <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 pb-16 pt-24 sm:px-6 sm:pb-20 sm:pt-28 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-8 lg:pb-24 lg:pt-32">
            {/* Left Copy */}
            <div className="space-y-6">
              <nav
                aria-label="Breadcrumb"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur-md"
              >
                <Link href="/" className="transition-colors hover:text-brand-gold">
                  {t("nav.home")}
                </Link>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <span className="text-brand-gold">{t("footer.aboutUs")}</span>
              </nav>

              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.26em] text-brand-gold">
                <UtensilsCrossed aria-hidden="true" className="h-4 w-4" />
                <span>{t("pages.about.specialtyRoastery")}</span>
              </div>

              <h1 className="font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.4)] sm:text-5xl lg:text-6xl">
                {heroTitle}
              </h1>

              <p className="max-w-xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
                {t("pages.about.heroSubtitle")}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/menu"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-gold px-7 py-3 text-sm font-bold text-brand-forest shadow-[0_16px_38px_rgba(230,189,119,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-gold-light"
                >
                  <span>{t("pages.about.exploreMenu")}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-12 items-center rounded-full border border-white/25 bg-white/[0.06] px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-brand-gold/60 hover:bg-white/10"
                >
                  {t("pages.about.bookTable")}
                </Link>
              </div>
            </div>

            {/* Right 3D Orbital Dish Pedestal */}
            <div
              className="relative mx-auto flex w-full max-w-md items-center justify-center py-6 lg:max-w-lg"
              style={{ perspective: "1200px" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-full bg-brand-gold/20 blur-3xl"
              />
              {/* Rotating dashed orbit */}
              <div
                aria-hidden="true"
                className="menu-hero-orbit pointer-events-none absolute h-[92%] w-[92%] rounded-full border border-dashed border-brand-gold/35"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[104%] w-[104%] rounded-full border border-white/10"
              />

              {/* Circular 3D showcase frame */}
              <div className="group relative aspect-square w-[82%] overflow-hidden rounded-full border-4 border-brand-gold/60 bg-brand-forest p-2 shadow-[0_36px_90px_rgba(0,0,0,0.55)] transition-transform duration-500 hover:[transform:rotateX(4deg)_rotateY(-5deg)_scale(1.02)]">
                <div className="relative h-full w-full overflow-hidden rounded-full">
                  <img
                    src={heroImage}
                    alt={heroTitle}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-forest-deep/75 via-transparent to-transparent" />
                </div>
              </div>

              {/* Floating 3D Depth Badges */}
              <div className="absolute -left-2 top-8 flex items-center gap-2.5 rounded-2xl border border-white/20 bg-brand-forest-deep/85 px-4 py-2.5 shadow-2xl backdrop-blur-md sm:-left-6">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gold text-brand-forest">
                  <Award className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-gold">
                    {t("pages.about.specialtyRoastery")}
                  </p>
                  <p className="text-xs font-semibold text-white">4.9 ★ Rated</p>
                </div>
              </div>

              <div className="absolute -bottom-2 right-0 flex items-center gap-2.5 rounded-2xl border border-brand-gold/35 bg-brand-forest-deep/90 px-4 py-2.5 shadow-2xl backdrop-blur-md sm:-right-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gold/20 text-brand-gold">
                  <Coffee className="h-4 w-4" />
                </span>
                <p className="text-xs font-semibold text-white">
                  {t("pages.about.freshArabica")}
                </p>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* 2. Asymmetric 3D Bento Story Section */}
      <RevealSection>
        <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand-gold-dark shadow-xs">
                <Sparkles className="h-3.5 w-3.5" />
                {t("pages.about.whoWeAre")}
              </span>
              <h2 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-brand-forest sm:text-4xl md:text-5xl">
                {storyTitle}
              </h2>
            </div>
            <p className="max-w-md text-sm text-brand-muted">
              {t("pages.about.pillarsDescription")}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Large 3D Image Bento Card */}
            <div
              className="group relative min-h-[340px] overflow-hidden rounded-[2rem] border border-brand-forest/10 bg-brand-cream-soft shadow-[0_24px_60px_rgba(43,7,16,0.14)] lg:col-span-6 lg:min-h-[460px]"
              style={{ perspective: "1000px" }}
            >
              <img
                src={storyImage}
                alt={storyTitle}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-forest-deep/85 via-brand-forest-deep/20 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-4 rounded-2xl border border-white/20 bg-brand-forest-deep/75 p-4 text-white backdrop-blur-md">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                    {t("pages.about.specialtyRoastery")}
                  </p>
                  <p className="mt-1 text-sm font-semibold">{t("pages.about.freshArabica")}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-gold text-brand-forest">
                  <Coffee className="h-5 w-5" />
                </span>
              </div>
            </div>

            {/* Right Bento Stack */}
            <div className="flex flex-col gap-5 lg:col-span-6">
              <div className="flex-1 rounded-[2rem] border border-brand-forest/10 bg-white p-6 shadow-[0_14px_40px_rgba(43,7,16,0.06)] sm:p-8">
                <p className="text-sm leading-7 text-brand-muted sm:text-base sm:leading-8">
                  {storyP1}
                </p>
                <blockquote className="mt-5 rounded-2xl border-s-4 border-brand-gold bg-brand-cream p-5 font-medium italic text-brand-forest">
                  {storyP2}
                </blockquote>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 rounded-full bg-brand-forest px-6 py-3 text-sm font-semibold text-brand-gold shadow-md transition-all hover:-translate-y-0.5 hover:bg-brand-forest-soft"
                  >
                    <span>{t("pages.about.exploreMenu")}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center rounded-full border border-brand-forest/15 bg-brand-cream px-6 py-3 text-sm font-semibold text-brand-forest transition-colors hover:border-brand-gold hover:bg-brand-gold/15"
                  >
                    {t("pages.about.bookTable")}
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {stats.slice(0, 2).map((st, idx) => (
                  <div
                    key={idx}
                    className="rounded-3xl border border-brand-forest/10 bg-brand-forest p-5 text-white shadow-lg"
                  >
                    <p className="font-serif text-3xl font-semibold text-brand-gold">
                      {st.value}
                    </p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wider text-white/75">
                      {st.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* 3. Staggered 3D Culinary Craft Section */}
      <RevealSection>
        <section
          className="relative isolate overflow-hidden bg-brand-forest-deep py-16 text-white sm:py-20 md:py-24"
          style={{
            background:
              "radial-gradient(ellipse at 25% 20%, rgba(181,31,43,0.28), transparent 52%), linear-gradient(135deg, #2b0710 0%, #4a0a17 50%, #1b050b 100%)",
          }}
        >
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-12 max-w-2xl space-y-3 text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-white/[0.06] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-gold backdrop-blur-md">
                <Flame aria-hidden="true" className="h-4 w-4" />
                {t("pages.about.ourCraft")}
              </span>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
                {t("pages.about.harvestToCup")}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:pb-8">
              {ROASTING_PILLARS.map((item, index) => {
                const Icon = index === 0 ? Coffee : index === 1 ? Flame : Sparkles;

                return (
                  <article
                    key={item.step}
                    className={`group relative flex min-h-64 flex-col rounded-[2rem] border border-white/15 bg-white/[0.055] p-7 shadow-[0_24px_60px_rgba(0,0,0,0.25)] backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:border-brand-gold/50 hover:bg-white/[0.09] ${
                      index === 1 ? "md:translate-y-6" : ""
                    }`}
                  >
                    <div className="mb-7 flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-gold/35 bg-brand-gold/15 text-brand-gold transition-colors group-hover:bg-brand-gold group-hover:text-brand-forest">
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <span className="font-serif text-4xl font-semibold text-white/20 transition-colors group-hover:text-brand-gold/40">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mb-3 text-xl font-semibold text-white sm:text-2xl">
                      {t(item.title)}
                    </h3>
                    <p className="text-sm leading-7 text-white/70 sm:text-base">
                      {t(item.text)}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* 4. Split Pillars & Floating Stats */}
      <RevealSection>
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="space-y-4 lg:col-span-4 lg:sticky lg:top-28">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-forest/10 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-gold-dark shadow-xs">
                <HeartHandshake aria-hidden="true" className="h-4 w-4" />
                {t("pages.about.ourPillars")}
              </span>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-brand-forest sm:text-4xl">
                {t("pages.about.whatDefinesUs")}
              </h2>
              <p className="text-sm leading-7 text-brand-muted">
                {t("pages.about.pillarsDescription")}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
              {values.map((v, idx) => {
                if (!v.title && !v.text) return null;

                return (
                  <article
                    key={idx}
                    className="group relative overflow-hidden rounded-[1.6rem] border border-brand-forest/10 bg-white p-6 shadow-[0_12px_34px_rgba(43,7,16,0.06)] transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-gold/50 hover:shadow-[0_24px_52px_rgba(43,7,16,0.14)]"
                  >
                    <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-gold/20 via-brand-gold to-brand-gold/20" />
                    <div className="mb-5 flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-forest/10 bg-brand-cream text-brand-forest transition-all duration-300 group-hover:border-brand-forest group-hover:bg-brand-forest group-hover:text-brand-gold">
                        <v.Icon aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <span className="font-serif text-sm font-semibold tracking-[0.18em] text-brand-gold-dark/70">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-brand-forest">
                      {v.title}
                    </h3>
                    <p className="text-sm leading-7 text-brand-muted/90">{v.text}</p>
                  </article>
                );
              })}
            </div>
          </div>

          <div
            className="relative isolate mt-12 overflow-hidden rounded-[2rem] border border-white/10 bg-brand-forest-deep px-5 py-9 text-white shadow-[0_28px_70px_rgba(43,7,16,0.22)] sm:px-8 sm:py-12 md:px-12"
            style={{
              background:
                "radial-gradient(ellipse at 50% 0%, rgba(230,189,119,0.16), transparent 55%), linear-gradient(135deg, #2b0710 0%, #1b050b 100%)",
            }}
          >
            <div className="relative grid grid-cols-2 gap-y-8 md:grid-cols-4 md:gap-4">
              {stats.map((st, idx) => {
                if (!st.value && !st.label) return null;

                return (
                  <div
                    key={idx}
                    className="space-y-2 px-2 text-center sm:px-4 md:border-e md:border-white/10 md:last:border-e-0"
                  >
                    <p className="font-serif text-3xl font-semibold tracking-tight text-brand-gold sm:text-4xl md:text-5xl">
                      {st.value}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70 sm:text-xs sm:tracking-[0.18em]">
                      {st.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </RevealSection>
    </div>
  );
}
