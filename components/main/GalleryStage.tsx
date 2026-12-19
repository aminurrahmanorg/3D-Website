"use client";

import { useActiveTemplate, useTemplateSections } from "@/hooks/useHomePageTemplates";
import { ChevronDown, ChevronUp, ImagePlus, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface GalleryImageItem {
  id: string;
  image: string;
  alt?: string;
  is_active: boolean;
  sort_order: number;
}

export function GalleryStage() {
  const { data: activeTemplate } = useActiveTemplate();
  const { data: sections = [], isLoading } = useTemplateSections(activeTemplate?.id);

  // Depth progress along the curved 3D gallery corridor (in px)
  const [walkZ, setWalkZ] = useState(0);
  const [lookX, setLookX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<GalleryImageItem | null>(null);

  const dragStartRef = useRef<{ x: number; y: number; walkZ: number } | null>(null);
  const movedRef = useRef(false);

  const galleryImages = useMemo(() => {
    const targetSection =
      sections.find((section) =>
        Array.isArray(section.settings_json?.booking_gallery),
      ) ||
      sections.find((section) => section.section_type === "featured_products") ||
      sections.find((section) => section.section_type === "hero_slider");

    const raw = targetSection?.settings_json?.booking_gallery;
    if (!Array.isArray(raw)) return [];

    const seenUrls = new Set<string>();
    return (raw as GalleryImageItem[])
      .filter((item) => {
        if (!item || !item.image || item.is_active === false) return false;
        const normalizedUrl = item.image.trim();
        if (!normalizedUrl || seenUrls.has(normalizedUrl)) return false;
        seenUrls.add(normalizedUrl);
        return true;
      })
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }, [sections]);

  const total = galleryImages.length;
  const spacingZ = 340;
  const maxWalkZ = Math.max(0, (total - 1) * spacingZ);

  const clampWalk = useCallback(
    (val: number) => Math.max(0, Math.min(maxWalkZ, val)),
    [maxWalkZ],
  );

  // Mouse wheel walks forward/backward inside the 3D corridor
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (lightboxImage || total === 0) return;
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      setWalkZ((prev) => clampWalk(prev + delta * 0.9));
    },
    [clampWalk, lightboxImage, total],
  );

  // Mouse drag walks forward/backward & pans camera slightly
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lightboxImage || total === 0) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, walkZ };
    movedRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) movedRef.current = true;
    setWalkZ(clampWalk(dragStartRef.current.walkZ - dy * 1.6));
    setLookX(Math.max(-14, Math.min(14, dx * 0.05)));
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
    setIsDragging(false);
    setLookX(0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
        setWalkZ((prev) => clampWalk(prev + spacingZ));
      }
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
        setWalkZ((prev) => clampWalk(prev - spacingZ));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
}, [clampWalk]);

if (isLoading) {
  return (
    <section className="flex h-[100svh] items-center justify-center bg-brand-forest-deep text-white">
      <div className="h-11 w-11 animate-spin rounded-full border-4 border-brand-gold/30 border-t-brand-gold" />
    </section>
  );
}

if (total === 0) {
  return (
    <section
      className="relative flex h-[100svh] flex-col items-center justify-center overflow-hidden bg-brand-forest-deep px-6 text-center text-white"
      style={{
        background:
          "radial-gradient(ellipse at 50% 40%, rgba(181,31,43,0.28), transparent 55%), linear-gradient(135deg, #1b050b 0%, #3b0814 50%, #22040c 100%)",
      }}
    >
      <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-gold/35 bg-brand-gold/15 text-brand-gold">
        <ImagePlus className="h-7 w-7" />
      </span>
      <h1 className="font-serif text-3xl font-semibold sm:text-4xl">
        3D Gallery Corridor
      </h1>
      <p className="mt-3 max-w-md text-sm text-white/70">
        No gallery images added yet. Upload images from the dashboard to walk through your 3D gallery.
      </p>
      <Link
        href="/admin/home-page"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-gold px-6 py-3 text-xs font-bold uppercase tracking-wider text-brand-forest transition-transform hover:-translate-y-0.5 hover:bg-brand-gold-light"
      >
        Add Gallery Images
      </Link>
    </section>
  );
}

const progressRatio = maxWalkZ > 0 ? walkZ / maxWalkZ : 0;
const curveAngle = progressRatio * 14 - 7 + lookX;

return (
  <section
    onWheel={handleWheel}
    onPointerDown={handlePointerDown}
    onPointerMove={handlePointerMove}
    onPointerUp={handlePointerUp}
    onPointerCancel={handlePointerUp}
    onPointerLeave={handlePointerUp}
    className={`relative flex h-[100svh] select-none flex-col justify-between overflow-hidden bg-[#140308] pt-20 pb-6 text-white ${isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    style={{
      background:
      "radial-gradient(ellipse at 50% 25%, rgba(244,215,161,0.16), transparent 48%), radial-gradient(ellipse at 50% 55%, rgba(91,13,27,0.5), #120207 78%)",
    }}
  >
    {/* Corridor 3D Perspective Floor */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-[-25%] bottom-[-18%] h-[44%] opacity-45"
      style={{
        transform: "perspective(850px) rotateX(74deg)",
        backgroundImage:
        "linear-gradient(90deg, rgba(230,189,119,0.15) 1px, transparent 1px), linear-gradient(0deg, rgba(230,189,119,0.15) 1px, transparent 1px)",
        backgroundSize: "58px 58px",
        backgroundPosition: `0px ${walkZ * 0.35}px`,
        maskImage: "radial-gradient(ellipse at 50% 35%, black 25%, transparent 74%)",
      }}
    />

    {/* Top Header Strip */}
    <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:px-8">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/35 bg-white/[0.06] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5" />
          3D Gallery Walk
        </span>
        <h1 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Curved Exhibition Hall
        </h1>
      </div>
      <p className="hidden text-xs text-white/65 sm:block">
        Scroll to walk inside • Click any frame to zoom
      </p>
    </div>

    {/* 3D Curved Corridor Stage */}
    <div
      className="relative z-10 flex flex-1 items-center justify-center overflow-hidden"
      style={{ perspective: "920px" }}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateY(${curveAngle}deg) translate3d(0, 0, ${walkZ}px)`,
          transition: isDragging ? "none" : "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative flex h-full w-full items-center justify-center"
      >
        {galleryImages.map((item, index) => {
          const isLeft = index % 2 === 0;
          const zPos = -index * spacingZ - 140;
          // Subtle curved wall offset
          const curveX = Math.sin(index * 0.45) * 45;
          const xPos = (isLeft ? -250 : 250) + curveX;
          const wallRotateY = isLeft ? 64 : -64;

              return (
                <button
                  key={item.id || index}
                  type="button"
                  aria-label={`Open gallery frame ${index + 1}`}
                  onClick={() => {
                    if (!movedRef.current) setLightboxImage(item);
                  }}
                  style={{
                    transform: `translate3d(${xPos}px, 0, ${zPos}px) rotateY(${wallRotateY}deg)`,
                  }}
                  className="group absolute h-[290px] w-[220px] overflow-hidden rounded-xl border-[6px] border-[#3d2314] bg-[#24130b] p-2 shadow-[0_28px_60px_rgba(0,0,0,0.7),inset_0_0_0_2px_rgba(230,189,119,0.55)] transition-shadow hover:shadow-[0_30px_70px_rgba(230,189,119,0.3)] sm:h-[340px] sm:w-[260px]"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-md border border-brand-gold/30 bg-black">
                    <img
                      src={item.image}
                      alt={item.alt || `Gallery frame ${index + 1}`}
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-white/10" />
                  </div>
                </button>
              );
            })
          }
        </div>
    </div>

    {/* Bottom Walk Controls */}
    <div className="relative z-20 mx-auto flex w-full max-w-xs items-center justify-between px-4">
      <button
        type="button"
        onClick={() => setWalkZ((prev) => clampWalk(prev - spacingZ))}
        disabled={walkZ <= 0}
        aria-label="Walk backward"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white backdrop-blur-md transition-colors hover:border-brand-gold hover:bg-brand-gold hover:text-brand-forest disabled:opacity-35"
      >
        <ChevronDown className="h-5 w-5" />
      </button>

        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold/85">
          {Math.round(progressRatio * 100)}% Inside
        </span>

        <button
          type="button"
          onClick={() => setWalkZ((prev) => clampWalk(prev + spacingZ))}
          disabled={walkZ >= maxWalkZ}
          aria-label="Walk forward"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white backdrop-blur-md transition-colors hover:border-brand-gold hover:bg-brand-gold hover:text-brand-forest disabled:opacity-35"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
    </div>

    {/* Lightbox Modal */}
    {lightboxImage && (
      <div
        onClick={() => setLightboxImage(null)}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200"
      >
        <button
          type="button"
          onClick={() => setLightboxImage(null)}
          aria-label="Close preview"
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-brand-gold hover:text-brand-forest"
        >
          <X className="h-5 w-5" />
        </button>
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[85vh] max-w-3xl overflow-hidden rounded-2xl border-4 border-brand-gold/60 bg-black p-2 shadow-2xl"
        >
          <img
            src={lightboxImage.image}
            alt={lightboxImage.alt || "Gallery preview"}
            className="max-h-[80vh] w-auto rounded-lg object-contain"
          />
        </div>
      </div>
    )}
  </section>
);
}
