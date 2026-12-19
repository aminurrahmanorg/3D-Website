import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { HomepageSection } from "@/hooks/useHomePageTemplates";
import { hasSupportedHeroImageFormat } from "@/utils/heroAssets";
import { HeroFloatingElements } from "./HeroFloatingElements";

function settingString(
  settings: Record<string, unknown>,
  key: string,
  fallback = "",
) {
  const value = settings[key];
  return typeof value === "string" ? value : fallback;
}

export function DishStorySection({
  section,
}: {
  section: HomepageSection;
}) {
  const settings = section.settings_json || {};
  const foodImage = settingString(settings, "food_image");
  if (!hasSupportedHeroImageFormat(foodImage)) return null;

  const floatingImages = Array.isArray(settings.floating_images)
    ? settings.floating_images.filter(
        (image): image is string =>
          typeof image === "string" && hasSupportedHeroImageFormat(image),
      )
    : [];
  const description = settingString(settings, "description");
  const background = settingString(
    settings,
    "background_color",
    "linear-gradient(135deg, #6f101b 0%, #390912 100%)",
  );
  const textColor = settingString(settings, "text_color", "#fff4e5");
  const accentColor = settingString(settings, "accent_color", "#edbd72");
  const ctaText = settingString(settings, "cta_text");
  const ctaLink = settingString(settings, "cta_link", "/menu");
  const watermarkTitle = settingString(
    settings,
    "watermark_text",
    section.title,
  );
  const imageOnRight = settingString(settings, "image_side") === "right";

  return (
    <section
      data-dish-story
      aria-label={section.title}
      className="relative isolate min-h-[92svh] overflow-hidden py-10 sm:py-12 lg:py-0"
      style={{ background, color: textColor }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 30% 45%, rgba(255,255,255,0.12), transparent 38%), radial-gradient(circle, rgba(255,240,220,0.22) 0.7px, transparent 1px)",
          backgroundSize: "auto, 76px 76px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[16vw] top-[12%] aspect-square w-[54vw] rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9vw] top-[20%] aspect-square w-[40vw] rounded-full border border-white/[0.07]"
      />

      <div
        aria-hidden="true"
        data-story-watermark
        className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden px-3 text-center text-[clamp(5rem,19vw,17rem)] font-bold uppercase leading-[0.78] tracking-[-0.09em] opacity-[0.12]"
      >
        {watermarkTitle}
      </div>

      <div className="relative z-[2] mx-auto grid min-h-[80svh] max-w-[1440px] items-center gap-6 px-6 sm:px-10 lg:min-h-[92svh] lg:grid-cols-2 lg:gap-10 lg:px-16">
        <div
          data-story-visual
          style={{ perspective: "1200px", transformStyle: "preserve-3d" }}
          className={`relative order-1 flex min-h-[42vh] items-center justify-center sm:min-h-[56vh] lg:min-h-[74svh] ${
            imageOnRight ? "lg:order-2" : "lg:order-1"
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] grid place-items-center"
          >
            <div
              data-story-glow
              className="h-[66%] w-[82%] rounded-full opacity-50 blur-[32px]"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(237,189,114,0.3) 0%, rgba(237,189,114,0.12) 42%, rgba(237,189,114,0) 74%)",
              }}
            />
          </div>
          {floatingImages.length > 0 && (
            <HeroFloatingElements
              images={floatingImages}
              animate
              layout="story"
            />
          )}
          <div className="relative z-[3] h-[42vh] w-full sm:h-[56vh] lg:h-[68vh]">
            <Image
              src={foodImage}
              alt={`${section.title} sushi dish`}
              fill
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 60vw, 48vw"
              loading="lazy"
              data-story-image
              className="object-contain drop-shadow-[0_32px_54px_rgba(0,0,0,0.42)]"
            />
          </div>
        </div>

        <div
          className={`relative z-[5] order-2 mx-auto w-full max-w-xl py-4 lg:py-12 ${
            imageOnRight ? "lg:order-1" : "lg:order-2"
          }`}
        >
          {section.subtitle && (
            <p
              data-story-copy-item
              className="mb-4 text-[10px] font-semibold uppercase tracking-[0.34em] sm:text-xs"
              style={{ color: accentColor }}
            >
              {section.subtitle}
            </p>
          )}
          <h2
            data-story-copy-item
            className="text-[clamp(3rem,7vw,7.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.075em] drop-shadow-[0_6px_28px_rgba(0,0,0,0.24)]"
          >
            {section.title}
          </h2>
          {description && (
            <p
              data-story-copy-item
              className="mt-6 max-w-lg text-sm leading-7 opacity-85 sm:text-base sm:leading-8"
            >
              {description}
            </p>
          )}
          {ctaText && ctaLink && (
            <Link
              data-story-copy-item
              href={ctaLink}
              className="group mt-7 inline-flex min-h-12 items-center gap-3 px-6 text-xs font-bold uppercase tracking-[0.16em] shadow-[0_14px_36px_rgba(0,0,0,0.24)] transition-transform duration-300 hover:-translate-y-0.5"
              style={{ backgroundColor: accentColor, color: "#24100c" }}
            >
              {ctaText}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
