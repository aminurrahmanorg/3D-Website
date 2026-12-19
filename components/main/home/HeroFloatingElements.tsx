"use client";

import Image from "next/image";
import { useState } from "react";

const heroPositions = [
  { left: "14%", top: "20%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
  { left: "31%", top: "25%", width: "clamp(2.25rem, 3.5vw, 3.5rem)" },
  { left: "50%", top: "14%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
  { left: "77%", top: "18%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
  { left: "42%", top: "48%", width: "clamp(2.25rem, 3.5vw, 3.5rem)" },
  { left: "88%", top: "30%", width: "clamp(2.25rem, 3.5vw, 3.5rem)" },
  { left: "86%", top: "48%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
  { left: "82%", top: "66%", width: "clamp(2.25rem, 3.5vw, 3.5rem)" },
  { left: "59%", top: "51%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
  { left: "70%", top: "76%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
  { left: "54%", top: "64%", width: "clamp(2.25rem, 3.5vw, 3.5rem)" },
  { left: "14%", top: "50%", width: "clamp(2.25rem, 3.5vw, 3.5rem)" },
  { left: "7%", top: "37%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
  { left: "34%", top: "75%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
  { left: "25%", top: "43%", width: "clamp(2.25rem, 3.5vw, 3.5rem)" },
  { left: "52%", top: "83%", width: "clamp(2.25rem, 3.5vw, 3.5rem)" },
  { left: "75%", top: "50%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
  { left: "80%", top: "37%", width: "clamp(2.25rem, 3.5vw, 3.5rem)" },
  { left: "63%", top: "28%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
  { left: "39%", top: "34%", width: "clamp(2.25rem, 3.5vw, 3.5rem)" },
  { left: "54%", top: "68%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
];
const storyPositions = [
  { left: "8%", top: "18%", width: "clamp(2.75rem, 5vw, 4.5rem)" },
  { left: "43%", top: "29%", width: "clamp(2.25rem, 4vw, 3.5rem)" },
  { left: "82%", top: "16%", width: "clamp(2.75rem, 5vw, 4.5rem)" },
  { left: "88%", top: "44%", width: "clamp(2.5rem, 4.5vw, 4rem)" },
  { left: "69%", top: "60%", width: "clamp(2.25rem, 4vw, 3.5rem)" },
  { left: "65%", top: "88%", width: "clamp(2.5rem, 4.5vw, 4rem)" },
  { left: "36%", top: "91%", width: "clamp(2.75rem, 5vw, 4.5rem)" },
  { left: "10%", top: "78%", width: "clamp(2.5rem, 4.5vw, 4rem)" },
  { left: "4%", top: "48%", width: "clamp(2.75rem, 5vw, 4.5rem)" },
  { left: "20%", top: "8%", width: "clamp(2.5rem, 4.5vw, 4rem)" },
  { left: "77%", top: "8%", width: "clamp(2.75rem, 5vw, 4.5rem)" },
  { left: "31%", top: "64%", width: "clamp(2.25rem, 4vw, 3.5rem)" },
  { left: "27%", top: "25%", width: "clamp(2rem, 3.5vw, 3rem)" },
  { left: "71%", top: "31%", width: "clamp(2rem, 3.5vw, 3rem)" },
  { left: "17%", top: "48%", width: "clamp(2rem, 3.5vw, 3rem)" },
  { left: "80%", top: "56%", width: "clamp(2rem, 3.5vw, 3rem)" },
  { left: "58%", top: "77%", width: "clamp(2rem, 3.5vw, 3rem)" },
  { left: "57%", top: "20%", width: "clamp(2rem, 3.5vw, 3rem)" },
  { left: "24%", top: "84%", width: "clamp(2rem, 3.5vw, 3rem)" },
  { left: "53%", top: "49%", width: "clamp(2rem, 3.5vw, 3rem)" },
];
const entrySides = ["top", "right", "bottom", "left"] as const;

export function HeroFloatingElements({
  images,
  animate = false,
  requireTransparency = false,
  layout = "hero",
}: {
  images: string[];
  animate?: boolean;
  requireTransparency?: boolean;
  layout?: "hero" | "story";
}) {
  const [opaqueImages, setOpaqueImages] = useState<Set<string>>(
    () => new Set(),
  );

  const verifyTransparency = (
    image: HTMLImageElement,
    source: string,
  ) => {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext("2d", { willReadFrequently: true });

    if (!context) {
      console.error("Could not verify transparency for hero image:", source);
      return;
    }

    try {
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(
        0,
        0,
        canvas.width,
        canvas.height,
      ).data;
      let transparentPixels = 0;

      for (let index = 3; index < pixels.length; index += 4) {
        if (pixels[index] < 245) transparentPixels += 1;
      }

      if (transparentPixels / (canvas.width * canvas.height) < 0.08) {
        setOpaqueImages((current) => {
          if (current.has(source)) return current;
          return new Set(current).add(source);
        });
      }
    } catch (error) {
      console.error("Could not verify transparency for hero image:", error);
    }
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-[5]" aria-hidden="true">
      {images.map((image, index) => {
        const layoutPositions =
          layout === "story" ? storyPositions : heroPositions;
        const position = layoutPositions[index % layoutPositions.length];
        const isOpaque = requireTransparency && opaqueImages.has(image);

        return (
          <div
            key={`${image}-${index}`}
            data-hero-float
            data-entry-side={
              layout === "story"
                ? entrySides[index % entrySides.length]
                : undefined
            }
            data-parallax={1 + (index % 3) * 0.4}
            className="hero-scroll-float absolute aspect-square"
            style={{ ...position, display: isOpaque ? "none" : undefined }}
          >
            <div
              className={`absolute inset-0 ${animate ? "dish-story-float" : ""}`}
              style={{
                animationDelay: animate ? `${index * -0.8}s` : undefined,
              }}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="(max-width: 640px) 18vw, 8vw"
                loading="lazy"
                onLoad={
                  requireTransparency
                    ? (event) =>
                        verifyTransparency(event.currentTarget, image)
                    : undefined
                }
                className="object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.28)]"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
