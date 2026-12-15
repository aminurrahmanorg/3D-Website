"use client";

import { Button } from "@/components/ui/button";
import { useSliderSlides } from "@/hooks/useShopData";
import { RefreshCw, Sparkles } from "lucide-react";
import { useRef } from "react";
import type { SliderSlide } from "@/hooks/useShopData";
import { HeroSlide } from "./HeroSlide";
import { useHeroScrollAnimation } from "./HeroScrollAnimation";

export function HeroSection({
  initialSlides,
}: {
  initialSlides?: SliderSlide[];
}) {
  const {
    data: slides = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useSliderSlides(true, initialSlides);
  const stageRef = useRef<HTMLDivElement>(null);

  useHeroScrollAnimation(stageRef, slides);

  if (isError) {
    return (
      <section
        id="home"
        className="flex min-h-[65svh] items-center justify-center bg-[#1b050b] px-6 pt-24 text-center text-white"
      >
        <div className="flex max-w-lg flex-col items-center gap-4">
          <p className="text-white/75">
            The homepage stories could not be loaded
            {error instanceof Error ? `: ${error.message}` : "."}
          </p>
          <Button
            className="rounded-full bg-[#e6bd77] px-6 text-[#26100d] hover:bg-[#f4d7a1]"
            onClick={() => refetch()}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Try again
          </Button>
        </div>
      </section>
    );
  }

  if (isLoading || (isFetching && slides.length === 0)) {
    return (
      <section
        id="home"
        aria-label="Loading homepage stories"
        className="relative min-h-[65svh] overflow-hidden bg-[#1b050b] pt-24"
      >
        <div className="absolute inset-0 animate-pulse bg-[radial-gradient(ellipse_at_50%_45%,rgba(255,104,49,0.2),transparent_48%)]" />
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section
        id="home"
        className="flex min-h-[65svh] items-center justify-center bg-[#1b050b] px-6 pt-24 text-white"
      >
        <div className="flex items-center gap-3 text-white/55">
          <Sparkles className="h-4 w-4 text-[#e6bd77]" />
          <p className="text-sm">No active hero slides are available.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="home"
      aria-label="Featured stories"
      className="relative overflow-clip bg-[#1b050b]"
    >
      <div ref={stageRef} className="hero-scroll-stage">
        {slides.map((slide, index) => (
          <HeroSlide key={slide.id} slide={slide} index={index} />
        ))}
        {slides.length > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-7 right-6 z-20 hidden items-center gap-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white/60 sm:flex md:right-12"
          >
            <span data-hero-counter-current className="text-[#e2c78e]">
              01
            </span>
            <span className="h-px w-8 bg-white/30" />
            <span>{String(slides.length).padStart(2, "0")}</span>
          </div>
        )}
      </div>
    </section>
  );
}
