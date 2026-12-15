"use client";

import Image from "next/image";
import { useState } from "react";

const positions = [
  { left: "14%", top: "20%", width: "clamp(4rem, 8vw, 7rem)" },
  { left: "77%", top: "18%", width: "clamp(3.5rem, 6vw, 5.5rem)" },
  { left: "77%", top: "66%", width: "clamp(3rem, 5vw, 4.5rem)" },
  { left: "14%", top: "54%", width: "clamp(2.75rem, 5vw, 4rem)" },
  { left: "54%", top: "12%", width: "clamp(2.5rem, 4vw, 3.75rem)" },
];

export function HeroFloatingElements({
  images,
  animate = false,
  requireTransparency = false,
}: {
  images: string[];
  animate?: boolean;
  requireTransparency?: boolean;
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
        const position = positions[index % positions.length];
        const isOpaque = requireTransparency && opaqueImages.has(image);

        return (
          <div
            key={`${image}-${index}`}
            data-hero-float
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
