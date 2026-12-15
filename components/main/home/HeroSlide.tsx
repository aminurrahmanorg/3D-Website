import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { SliderSlide } from "@/hooks/useShopData";
import { hasSupportedHeroImageFormat } from "@/utils/heroAssets";
import { HeroFloatingElements } from "./HeroFloatingElements";

function HeroPattern({
  style,
  id,
}: {
  style: string;
  id: string;
}) {
  if (style === "none") return null;

  if (style === "asanoha") {
    return (
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-[0.08]"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id={id} width="84" height="84" patternUnits="userSpaceOnUse">
            <path
              d="M42 0 84 42 42 84 0 42 42 0Zm0 0v84M0 42h84M14 14l56 56M70 14 14 70"
              fill="none"
              stroke="rgba(255,230,210,0.72)"
              strokeWidth="0.7"
            />
            <circle cx="42" cy="42" r="13" fill="none" stroke="rgba(255,230,210,0.55)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-[0.09]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={id} width="90" height="45" patternUnits="userSpaceOnUse">
          <path
            d="M-45 45a45 45 0 0 1 90 0 22.5 22.5 0 0 1-45 0 11.25 11.25 0 0 1 22.5 0M45 45a45 45 0 0 1 90 0 22.5 22.5 0 0 1-45 0 11.25 11.25 0 0 1 22.5 0"
            fill="none"
            stroke="rgba(255,230,210,0.72)"
            strokeWidth="0.8"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function HeroSlide({
  slide,
  index,
}: {
  slide: SliderSlide;
  index: number;
}) {
  const textStyle = { color: slide.text_color } satisfies CSSProperties;
  const patternId = `hero-pattern-${slide.id}-${index}`;
  const foodImage =
    slide.food_image && hasSupportedHeroImageFormat(slide.food_image)
      ? slide.food_image
      : null;
  const floatingImages = slide.floating_images.filter(
    hasSupportedHeroImageFormat,
  );
  const plateTilt = Math.min(14, Math.max(6, slide.animation_settings.tilt));

  return (
    <article
      data-hero-scene
      aria-hidden={index !== 0}
      className="hero-scroll-scene pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        data-hero-background
        className="hero-scroll-background absolute inset-0 z-0"
        style={{ background: slide.background_color }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 42%, rgba(255, 169, 91, 0.22) 0%, rgba(238, 119, 62, 0.12) 28%, transparent 62%), radial-gradient(ellipse at 50% 112%, rgba(8, 1, 7, 0.3) 0%, transparent 58%)",
          }}
        />
        <HeroPattern style={slide.pattern_style} id={patternId} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] opacity-[0.09]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,235,215,0.75) 0.7px, transparent 1px)",
            backgroundSize: "82px 82px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[50%] z-[2] h-[24%] w-[92%] -translate-x-1/2 -translate-y-1/2 sm:h-[28%] sm:w-[82%]"
        >
          <svg
            className="h-full w-full overflow-visible drop-shadow-[0_24px_28px_rgba(0,0,0,0.42)]"
            viewBox="0 0 1000 260"
            fill="none"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={`${patternId}-rim`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#dfcfac" />
                <stop offset="0.12" stopColor="#534d42" />
                <stop offset="0.42" stopColor="#181a19" />
                <stop offset="0.86" stopColor="#080a0d" />
                <stop offset="1" stopColor="#c8b58c" />
              </linearGradient>
              <radialGradient id={`${patternId}-surface`} cx="50%" cy="28%" r="78%">
                <stop offset="0" stopColor="#36362f" />
                <stop offset="0.55" stopColor="#1c1e1c" />
                <stop offset="1" stopColor="#090b0e" />
              </radialGradient>
            </defs>
            <ellipse
              cx="500"
              cy="147"
              rx="456"
              ry="97"
              fill="#06070a"
              fillOpacity="0.88"
            />
            <ellipse
              cx="500"
              cy="130"
              rx="477"
              ry="108"
              fill={`url(#${patternId}-rim)`}
              stroke="rgba(236,220,188,0.92)"
              strokeWidth="4"
            />
            <ellipse
              cx="500"
              cy="130"
              rx="461"
              ry="94"
              fill={`url(#${patternId}-surface)`}
              stroke="rgba(12,13,14,0.95)"
              strokeWidth="3"
            />
            <ellipse
              cx="500"
              cy="130"
              rx="435"
              ry="77"
              fill="none"
              stroke="rgba(241,224,190,0.3)"
              strokeWidth="2"
            />
            <path
              d="M65 130C225 38 775 38 935 130"
              fill="none"
              stroke="rgba(255,244,218,0.26)"
              strokeWidth="2"
            />
          </svg>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[22vw] top-[12%] z-[1] aspect-square w-[68vw] rounded-full border border-white/[0.08] sm:-right-[8vw] sm:w-[48vw]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[15vw] top-[19%] z-[1] aspect-square w-[54vw] rounded-full border border-white/[0.05] sm:-right-[3vw] sm:w-[38vw]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(17,2,9,0.08)_70%,rgba(12,1,7,0.3)_100%)]"
        />
      </div>

      {slide.heading && (
        <div className="pointer-events-none absolute inset-x-0 top-[19%] z-[2] flex justify-center px-3 sm:top-[17%]">
          <h1
            data-hero-title
            className="relative w-full max-w-[94vw] break-words px-2 text-center text-[clamp(2.25rem,12vw,4.25rem)] font-bold uppercase leading-[0.86] tracking-[-0.075em] text-[#fff3df] text-balance drop-shadow-[0_8px_36px_rgba(29,2,8,0.28)] sm:px-6 sm:text-[clamp(3.75rem,10vw,8rem)] sm:leading-[0.82] lg:text-[clamp(6rem,14vw,13rem)]"
            style={textStyle}
          >
            {slide.heading}
          </h1>
        </div>
      )}

      {floatingImages.length > 0 && (
        <HeroFloatingElements
          images={floatingImages}
          requireTransparency
        />
      )}

      {foodImage && (
        <div
          data-hero-food={index}
          className="hero-scroll-food absolute left-0 right-0 top-[3%] z-[4] mx-auto h-[76%] w-[76vw] max-w-[48rem] sm:w-[60vw] lg:w-[46vw]"
        >
          <div
            className="relative h-full w-full"
            style={{
              transform: `rotateX(${plateTilt + 5}deg)`,
              transformOrigin: "50% 58%",
              transformStyle: "preserve-3d",
            }}
          >
            <Image
              src={foodImage}
              alt={slide.heading}
              fill
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "low"}
              sizes="(max-width: 640px) 76vw, (max-width: 1024px) 60vw, 46vw"
              className="object-contain drop-shadow-[0_34px_60px_rgba(15,1,7,0.55)]"
            />
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 z-[6] mx-auto w-full max-w-[1440px] px-4 sm:px-10 lg:px-16">
        <div className="pointer-events-auto absolute bottom-[14%] left-4 max-w-[min(90%,21rem)] sm:bottom-[15%] sm:left-10 sm:max-w-[min(84%,22rem)] lg:left-16">
          {slide.subtitle && (
            <p
              data-hero-subtitle
              className="mb-3 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#f4d5a4] sm:text-xs"
              style={textStyle}
            >
              {slide.subtitle}
            </p>
          )}
          {slide.supporting_heading && (
            <h2
              data-hero-supporting-heading
              className="line-clamp-2 max-w-[21rem] text-[clamp(1.55rem,2.7vw,2.45rem)] font-semibold leading-[1.04] tracking-[-0.045em] drop-shadow-[0_4px_20px_rgba(20,1,8,0.3)]"
              style={textStyle}
            >
              {slide.supporting_heading}
            </h2>
          )}
          {slide.text && (
            <p
              data-hero-description
              className="mt-3 line-clamp-3 max-w-[21rem] text-xs leading-5 text-white/80 sm:mt-4 sm:text-sm sm:leading-6"
              style={textStyle}
            >
              {slide.text}
            </p>
          )}

          {(slide.cta_text || slide.secondary_cta_text) && (
            <div data-hero-actions className="mt-5 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
              {slide.cta_text && slide.cta_link && (
                <Link
                  href={slide.cta_link}
                  className="group inline-flex min-h-11 items-center gap-3 bg-[#e6bd77] px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#26100d] shadow-[0_14px_36px_rgba(0,0,0,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#f4d7a1] sm:min-h-12 sm:px-6 sm:text-xs"
                >
                  {slide.cta_text}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              )}
              {slide.secondary_cta_text && slide.secondary_cta_link && (
                <Link
                  href={slide.secondary_cta_link}
                  className="inline-flex min-h-11 items-center border border-white/35 bg-white/[0.06] px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-md transition-colors hover:border-white/70 hover:bg-white/10 sm:min-h-12 sm:px-6 sm:text-xs"
                >
                  {slide.secondary_cta_text}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      <div
        data-hero-scroll-indicator
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 left-1/2 z-[6] hidden -translate-x-1/2 flex-col items-center gap-1 text-[9px] font-medium uppercase tracking-[0.28em] text-white/65 sm:flex"
      >
        <span>Scroll to explore</span>
        <ArrowDown className="h-3.5 w-3.5" />
      </div>
    </article>
  );
}
