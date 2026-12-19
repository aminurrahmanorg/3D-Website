"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef, type ReactNode } from "react";

gsap.registerPlugin(ScrollTrigger);

export function RevealSection({
  children,
  direction = "left",
}: {
  children: ReactNode;
  direction?: "left" | "right";
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    const story = root?.querySelector<HTMLElement>("[data-dish-story]");
    if (!root || !story) return;

    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      const directionMultiplier = direction === "left" ? -1 : 1;

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const watermark = story.querySelector<HTMLElement>(
          "[data-story-watermark]",
        );
        const visual = story.querySelector<HTMLElement>("[data-story-visual]");
        const glow = story.querySelector<HTMLElement>("[data-story-glow]");
        const image = story.querySelector<HTMLElement>("[data-story-image]");
        const floats = Array.from(
          story.querySelectorAll<HTMLElement>("[data-hero-float]"),
        );
        const copyItems = Array.from(
          story.querySelectorAll<HTMLElement>("[data-story-copy-item]"),
        );

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: story,
            start: "top 82%",
            end: "top 32%",
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });

        if (watermark) {
          timeline.fromTo(
            watermark,
            {
              autoAlpha: 0,
              x: directionMultiplier * 150,
              scale: 0.9,
              filter: "blur(10px)",
            },
            {
              autoAlpha: 0.12,
              x: 0,
              scale: 1,
              filter: "blur(0px)",
              duration: 0.95,
              ease: "power2.out",
            },
            0,
          );
        }

        if (visual) {
          timeline.fromTo(
            visual,
            {
              autoAlpha: 0,
              x: directionMultiplier * 76,
              y: 24,
              scale: 0.9,
            },
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              scale: 1,
              duration: 0.85,
              ease: "power3.out",
            },
            0.04,
          );
        }

        if (glow) {
          timeline.fromTo(
            glow,
            { autoAlpha: 0, scale: 0.82 },
            {
              autoAlpha: 0.78,
              scale: 1.08,
              duration: 0.9,
              ease: "power2.out",
            },
            0.12,
          );
        }

        if (image) {
          timeline.fromTo(
            image,
            {
              rotationY: directionMultiplier * 24,
              rotationZ: directionMultiplier * 9,
              scale: 0.74,
              y: 72,
            },
            {
              rotationY: 0,
              rotationZ: 0,
              scale: 1,
              y: 0,
              duration: 1,
              ease: "power3.out",
            },
            0.1,
          );
        }

        floats.forEach((element, index) => {
          const entrySide = element.dataset.entrySide;
          const sideJitter = index % 2 === 0 ? -1 : 1;
          timeline.fromTo(
            element,
            {
              autoAlpha: 0,
              x: () => {
                const travel = (visual?.clientWidth ?? story.clientWidth) * 0.58;
                if (entrySide === "left") return -travel;
                if (entrySide === "right") return travel;
                return sideJitter * travel * 0.14;
              },
              y: () => {
                const travel = (visual?.clientHeight ?? story.clientHeight) * 0.58;
                if (entrySide === "top") return -travel;
                if (entrySide === "bottom") return travel;
                return sideJitter * travel * 0.14;
              },
              scale: 0.68,
              rotationZ: sideJitter * 14,
            },
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              scale: 1,
              rotationZ: 0,
              duration: 0.72,
              ease: "power2.out",
            },
            0.14 + index * 0.08,
          );
        });

        copyItems.forEach((element, index) => {
          timeline.fromTo(
            element,
            {
              autoAlpha: 0,
              x: directionMultiplier * -34,
              y: 14,
              rotationY: index === 1 ? directionMultiplier * -12 : 0,
              scale: index === 1 ? 0.88 : 1,
              filter: "blur(5px)",
            },
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              rotationY: 0,
              scale: 1,
              filter: "blur(0px)",
              duration: 0.66,
              ease: "power2.out",
            },
            0.18 + index * 0.1,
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
  }, [direction]);

  return <div ref={ref}>{children}</div>;
}
