"use client";

import Image from "next/image";
import type { HomepageSection } from "@/hooks/useHomePageTemplates";
import { hasSupportedHeroImageFormat } from "@/utils/heroAssets";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

const TABLE_PARTICLES = Array.from({ length: 16 }, (_, index) => ({
  left: 17 + ((index * 29) % 66),
  top: 38 + ((index * 17) % 32),
  size: index % 4 === 0 ? 4 : 2.5,
}));

function getTableProducts(section: HomepageSection) {
  const products = section.settings_json?.table_products;
  return Array.isArray(products)
    ? products.filter(
        (image): image is string =>
          typeof image === "string" && hasSupportedHeroImageFormat(image),
      )
    : [];
}

function getTablePosition(index: number, count: number) {
  if (count === 1) return { x: 50, y: 56 };
  const angle = (-150 + (360 * index) / count) * (Math.PI / 180);
  return {
    x: 50 + Math.cos(angle) * 27,
    y: 56 + Math.sin(angle) * 14,
  };
}

export function TableExperienceSection({
  section,
}: {
  section: HomepageSection;
}) {
  const rootRef = useRef<HTMLElement | null>(null);
  const products = getTableProducts(section);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || products.length === 0) return;

    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const title = root.querySelector<HTMLElement>("[data-table-title]");
        const subtitle = root.querySelector<HTMLElement>(
          "[data-table-subtitle]",
        );
        const tableSheen = root.querySelector<HTMLElement>(
          "[data-table-sheen]",
        );
        const tableGlow = root.querySelector<HTMLElement>(
          "[data-table-glow]",
        );
        const dishes = Array.from(
          root.querySelectorAll<HTMLElement>("[data-table-dish]"),
        );
        const particles = Array.from(
          root.querySelectorAll<HTMLElement>("[data-table-particle]"),
        );
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${root.clientHeight * 1.55}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.85,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (title) {
          timeline.fromTo(
            title,
            { autoAlpha: 0, y: 48, scale: 0.88, filter: "blur(12px)" },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              filter: "blur(0px)",
              duration: 0.7,
              ease: "power2.out",
            },
            0,
          );
        }
        if (subtitle) {
          timeline.fromTo(
            subtitle,
            { autoAlpha: 0, y: 22 },
            {
              autoAlpha: 0.72,
              y: 0,
              duration: 0.55,
              ease: "power2.out",
            },
            0.18,
          );
        }
        if (tableSheen) {
          timeline.fromTo(
            tableSheen,
            { autoAlpha: 0.08, xPercent: -34 },
            {
              autoAlpha: 0.62,
              xPercent: 34,
              duration: 1.22,
              ease: "none",
            },
            0.18,
          );
        }
        if (tableGlow) {
          timeline.fromTo(
            tableGlow,
            { autoAlpha: 0, scale: 0.76 },
            {
              autoAlpha: 0.42,
              scale: 1,
              duration: 1.12,
              ease: "none",
            },
            0.16,
          );
          timeline.to(
            tableGlow,
            {
              autoAlpha: 0.22,
              scale: 1.08,
              duration: 0.3,
              ease: "sine.out",
            },
            1.2,
          );
        }
        particles.forEach((particle, index) => {
          const drift = index % 2 === 0 ? -12 : 12;
          timeline.fromTo(
            particle,
            { autoAlpha: 0, scale: 0.15, x: -drift, y: 14, z: -20 },
            {
              autoAlpha: index % 3 === 0 ? 0.78 : 0.56,
              scale: 1,
              x: drift,
              y: -14,
              z: 0,
              duration: 0.96,
              ease: "none",
            },
            0.12 + (index % 5) * 0.035,
          );
          timeline.to(
            particle,
            {
              autoAlpha: index % 3 === 0 ? 0.28 : 0.16,
              scale: 0.72,
              y: -22,
              duration: 0.24,
              ease: "sine.inOut",
            },
            1.12 + (index % 3) * 0.035,
          );
        });
        if (title) {
          timeline.to(
            title,
            {
              y: -10,
              scale: 1.02,
              duration: 0.5,
              ease: "none",
            },
            0.8,
          );
        }

        const entranceDirections = [
          { x: -0.62, y: -0.2 },
          { x: 0.18, y: -0.38 },
          { x: 0.62, y: 0.18 },
          { x: -0.18, y: 0.38 },
        ] as const;
        dishes.forEach((dish, index) => {
          const entrance = entranceDirections[index % entranceDirections.length];

          timeline.fromTo(
            dish,
            {
              autoAlpha: 0,
              x: () => entrance.x * root.clientWidth,
              y: () => entrance.y * root.clientHeight,
              z: -360,
              scale: 0.38,
              rotationX: index % 2 === 0 ? -12 : 12,
              rotationY: index % 2 === 0 ? -38 : 38,
              rotationZ: index % 2 === 0 ? -18 : 18,
            },
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              z: 12,
              scale: 1,
              rotationX: 20,
              rotationY: 0,
              rotationZ: index % 2 === 0 ? -1.2 : 1.2,
              duration: 1.08,
              ease: "power2.out",
            },
            0.22 + (index % 2) * 0.06,
          );
          timeline.to(
            dish,
            {
              y: index % 2 === 0 ? -4 : 4,
              rotationZ: 0,
              duration: 0.16,
              ease: "sine.out",
            },
            1.36,
          );
        });

        return () => {
          timeline.scrollTrigger?.kill();
          timeline.kill();
        };
      });

      return () => media.revert();
    }, root);

    return () => context.revert();
  }, [products.length]);

  if (products.length === 0) return null;

  return (
    <section
      ref={rootRef}
      data-table-scene
      aria-labelledby={`table-scene-title-${section.id}`}
      className="relative isolate h-[100svh] overflow-hidden bg-[#100d0b] text-[#fff4e5]"
      style={{
        background:
          "radial-gradient(ellipse at 50% 45%, rgba(116,75,47,0.28), transparent 52%), linear-gradient(145deg, #0b0d12 0%, #17110e 52%, #08090d 100%)",
        perspective: "1400px",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 52%, transparent 0 34%, rgba(0,0,0,0.6) 76%), repeating-linear-gradient(0deg, transparent 0 5px, rgba(255,255,255,0.018) 6px, transparent 7px)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[56%] h-[min(43%,70vw)] w-[94%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-4 border-[#503828] shadow-[0_38px_75px_rgba(0,0,0,0.7),inset_0_8px_18px_rgba(255,224,184,0.16)] sm:h-[43%] sm:w-[88%] sm:border-[10px] lg:w-[82%]"
        style={{
          background:
            "repeating-linear-gradient(90deg, rgba(13,9,8,0.05) 0 3px, rgba(221,174,119,0.08) 4px 6px, rgba(26,15,12,0.08) 7px 10px), radial-gradient(ellipse at 50% 40%, #60412c 0%, #34241b 57%, #17120f 100%)",
        }}
      >
        <div className="absolute inset-[5%] rounded-[50%] border border-[#d1a878]/25" />
        <div className="absolute inset-[13%] rounded-[50%] border border-[#d1a878]/15" />
        <div
          data-table-sheen
          className="pointer-events-none absolute inset-[2%] rounded-[50%] opacity-0 mix-blend-screen"
          style={{
            background:
              "linear-gradient(110deg, transparent 30%, rgba(255,232,193,0.02) 42%, rgba(255,232,193,0.16) 50%, rgba(255,232,193,0.02) 58%, transparent 70%)",
            filter: "blur(2px)",
          }}
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <div
          data-table-glow
          className="absolute left-1/2 top-[56%] h-[30%] w-[66%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(244,178,101,0.28)_0%,rgba(196,117,57,0.12)_42%,transparent_74%)] opacity-0 blur-2xl mix-blend-screen"
          style={{ translate: "-50% -50%" }}
        />
        {TABLE_PARTICLES.map((particle, index) => (
          <span
            key={index}
            data-table-particle
            className="absolute rounded-full bg-[#fffdf5] opacity-0 mix-blend-screen shadow-[0_0_9px_2px_rgba(255,255,255,0.55)]"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              width: particle.size,
              height: particle.size,
            }}
          />
        ))}
      </div>

      <div className="absolute inset-x-4 top-[10%] z-[2] text-center sm:top-[8%]">
        {section.subtitle && (
          <p
            data-table-subtitle
            className="mb-3 text-[10px] font-semibold uppercase tracking-[0.42em] text-[#e5bd87] sm:text-xs"
          >
            {section.subtitle}
          </p>
        )}
        <h2
          id={`table-scene-title-${section.id}`}
          data-table-title
          className="mx-auto max-w-[90vw] text-balance text-[clamp(2.6rem,8vw,7.5rem)] font-bold uppercase leading-[0.86] tracking-[-0.075em] drop-shadow-[0_10px_36px_rgba(0,0,0,0.55)]"
        >
          {section.title}
        </h2>
      </div>

      <div className="pointer-events-none absolute inset-0 z-[3]">
        {products.map((image, index) => {
          const position = getTablePosition(index, products.length);
          return (
            <div
              key={`${image}-${index}`}
              data-table-dish
              className="absolute aspect-[1.3/1] w-[clamp(4.75rem,18vw,6.5rem)] -translate-x-1/2 -translate-y-1/2 rounded-[48%] border border-[#e8d5b0]/70 bg-[radial-gradient(ellipse_at_50%_38%,#343331_0%,#111214_68%,#050608_100%)] shadow-[0_18px_28px_rgba(0,0,0,0.64),inset_0_2px_8px_rgba(255,244,218,0.2)] sm:w-[clamp(7rem,13vw,11rem)]"
              style={{
                left: `${position.x}%`,
                top: `${position.y}%`,
                translate: "-50% -50%",
                transformStyle: "preserve-3d",
              }}
            >
              <div className="absolute inset-[7%] rounded-[48%] border border-white/10" />
              <Image
                src={image}
                alt={`${section.title} dish ${index + 1}`}
                fill
                sizes="(max-width: 640px) 25vw, 16vw"
                loading="lazy"
                className="object-contain p-[5%] drop-shadow-[0_10px_14px_rgba(0,0,0,0.58)]"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
