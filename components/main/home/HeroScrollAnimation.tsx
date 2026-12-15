"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, type RefObject } from "react";
import type { SliderSlide } from "@/hooks/useShopData";

gsap.registerPlugin(ScrollTrigger);

function bounded(value: number, min: number, max: number, fallback: number) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : fallback));
}

function setSceneAccess(scene: HTMLElement, active: boolean) {
  scene.inert = !active;
  scene.setAttribute("aria-hidden", String(!active));
}

function getPlateState(
  stage: HTMLElement,
  slides: SliderSlide[],
  plateIndex: number,
  activeIndex: number,
) {
  let position = plateIndex - activeIndex;
  if (slides.length > 2) {
    const halfLength = Math.floor(slides.length / 2);
    if (position > halfLength) position -= slides.length;
    if (position < -halfLength) position += slides.length;
  }
  const distance = Math.abs(position);
  const slot =
    distance === 0 ? "center" : distance === 1 ? "side" : "hidden";
  const settings = slides[plateIndex].animation_settings;
  const sideRotation = Math.min(
    48,
    22 + bounded(settings.rotation, 0, 45, 14) * 0.45,
  );
  const direction = position < 0 ? -1 : 1;
  const outerX = Math.min(0.34, 0.26 + 0.02 * (distance - 2));

  return {
    autoAlpha: slot === "center" ? 1 : slot === "side" ? 0.72 : 0,
    x:
      slot === "center"
        ? 0
        : () =>
            direction *
            stage.clientWidth *
            (slot === "side" ? 0.29 : outerX),
    y:
      slot === "center"
        ? () => stage.clientHeight * 0.045
        : () =>
            stage.clientHeight *
            (slot === "side" ? 0.07 : 0.12),
    z: slot === "center" ? 105 : slot === "side" ? -110 : -420,
    rotationX:
      slot === "center"
        ? 12 + bounded(settings.tilt, 0, 30, 8) * 0.25
        : slot === "side"
          ? 7
          : 12,
    rotationY: slot === "center" ? 0 : -direction * sideRotation,
    rotationZ: slot === "center" ? 0 : direction * 7,
    scale:
      slot === "center"
        ? bounded(settings.scale, 1, 1.5, 1.06)
        : slot === "side"
          ? 0.42 + (bounded(settings.scale, 1, 1.5, 1.06) - 1) * 0.08
          : 0.25,
    zIndex: slot === "center" ? 4 : slot === "side" ? 3 : 1,
  };
}

export function useHeroScrollAnimation(
  stageRef: RefObject<HTMLDivElement | null>,
  slides: SliderSlide[],
) {
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || slides.length === 0) return;

    const context = gsap.context(() => {
      const scenes = Array.from(
        stage.querySelectorAll<HTMLElement>("[data-hero-scene]"),
      );
      const plates = Array.from(
        stage.querySelectorAll<HTMLElement>("[data-hero-food]"),
      );
      if (scenes.length === 0) return;

      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: reduce)", () => {
        scenes.forEach((scene) => setSceneAccess(scene, true));
      });

      media.add("(prefers-reduced-motion: no-preference)", () => {
        let activeIndex = -1;
        const currentCounter = stage.querySelector<HTMLElement>(
          "[data-hero-counter-current]",
        );
        const setActiveScene = (progress: number) => {
          const nextIndex = Math.min(
            scenes.length - 1,
            Math.floor(progress * scenes.length),
          );
          if (nextIndex === activeIndex) return;

          activeIndex = nextIndex;
          scenes.forEach((scene, index) =>
            setSceneAccess(scene, index === activeIndex),
          );
          if (currentCounter) {
            currentCounter.textContent = String(activeIndex + 1).padStart(
              2,
              "0",
            );
          }
        };
        const getTextElements = (scene: HTMLElement) =>
          Array.from(
            scene.querySelectorAll<HTMLElement>(
              "[data-hero-title], [data-hero-subtitle], [data-hero-supporting-heading], [data-hero-description], [data-hero-actions], [data-hero-scroll-indicator]",
            ),
          );
        const getSceneFloats = (scene: HTMLElement) =>
          Array.from(
            scene.querySelectorAll<HTMLElement>("[data-hero-float]"),
          );

        scenes.forEach((scene, index) => {
          const active = index === 0;
          const background =
            scene.querySelector<HTMLElement>("[data-hero-background]");
          if (background) {
            gsap.set(background, {
              autoAlpha: active ? 1 : 0,
              scale: active ? 1 : 1.08,
              yPercent: active ? 0 : -4,
            });
          }
          const textElements = getTextElements(scene);
          if (textElements.length > 0) {
            gsap.set(textElements, {
              autoAlpha: active ? 1 : 0,
              x: 0,
              y: 0,
              scale: 1,
            });
          }
          const floats = getSceneFloats(scene);
          if (floats.length > 0) {
            gsap.set(floats, {
              autoAlpha: active ? 1 : 0,
              x: 0,
              y: 0,
              z: 0,
              rotationY: 0,
              rotationZ: 0,
              scale: 1,
            });
          }
          setSceneAccess(scene, active);
        });

        plates.forEach((plate) => {
          const plateIndex = Number(plate.dataset.heroFood);
          if (Number.isInteger(plateIndex) && slides[plateIndex]) {
            gsap.set(
              plate,
              getPlateState(stage, slides, plateIndex, 0),
            );
          }
        });

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () =>
              `+=${stage.getBoundingClientRect().height * scenes.length}`,
            pin: true,
            pinSpacing: true,
            scrub: 1.2,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => setActiveScene(self.progress),
          },
        });

        for (let index = 0; index < scenes.length - 1; index += 1) {
          const currentScene = scenes[index];
          const nextScene = scenes[index + 1];
          const currentSlide = slides[index];
          const nextSlide = slides[index + 1];
          const transition = bounded(
            currentSlide.animation_settings.transition,
            0.3,
            0.9,
            0.65,
          );
          const parallax = bounded(
            currentSlide.animation_settings.parallax,
            0.25,
            2,
            1,
          );
          const nextParallax = bounded(
            nextSlide.animation_settings.parallax,
            0.25,
            2,
            1,
          );
          const segmentStart = index;
          const currentBackground =
            currentScene.querySelector<HTMLElement>("[data-hero-background]");
          const nextBackground =
            nextScene.querySelector<HTMLElement>("[data-hero-background]");

          if (currentBackground) {
            timeline.to(
              currentBackground,
              {
                autoAlpha: 0,
                scale: 1.08,
                yPercent: 4 * parallax,
                duration: transition,
                ease: "power1.inOut",
              },
              segmentStart,
            );
          }
          if (nextBackground) {
            timeline.fromTo(
              nextBackground,
              {
                autoAlpha: 0,
                scale: 1.1,
                yPercent: -4 * nextParallax,
              },
              {
                autoAlpha: 1,
                scale: 1,
                yPercent: 3 * nextParallax,
                duration: transition,
                ease: "power1.out",
                immediateRender: false,
              },
              segmentStart,
            );
          }

          getTextElements(currentScene).forEach((element, itemIndex) => {
            timeline.to(
              element,
              {
                autoAlpha: 0,
                x: itemIndex % 2 === 0 ? -26 : 26,
                y: -12 - itemIndex * 2,
                scale: itemIndex === 0 ? 0.94 : 0.98,
                duration: transition * 0.3,
                ease: "power1.in",
              },
              segmentStart,
            );
          });
          getTextElements(nextScene).forEach((element, itemIndex) => {
            const enterStart = transition * 0.36;
            const stagger = transition * 0.045 * itemIndex;
            timeline.fromTo(
              element,
              {
                autoAlpha: 0,
                x: itemIndex % 2 === 0 ? 26 : -26,
                y: 20 + itemIndex * 3,
                scale: itemIndex === 0 ? 0.9 : 0.98,
              },
              {
                autoAlpha: 1,
                x: 0,
                y: 0,
                scale: 1,
                duration: transition - enterStart - stagger,
                ease: "power2.out",
                immediateRender: false,
              },
              segmentStart + enterStart + stagger,
            );
          });

          getSceneFloats(currentScene).forEach((element, floatIndex) => {
            const depth =
              Number(element.dataset.parallax || 1) * parallax;
            timeline.to(
              element,
              {
                autoAlpha: 0,
                x: (floatIndex % 2 === 0 ? -1 : 1) * 36 * depth,
                y: (floatIndex % 2 === 0 ? -1 : 1) * 28 * depth,
                z: -64 * depth,
                rotationY: floatIndex % 2 === 0 ? -16 : 16,
                scale: 0.76,
                duration: transition,
                ease: "power1.in",
              },
              segmentStart,
            );
          });
          const nextFloats = getSceneFloats(nextScene);
          nextFloats.forEach((element, floatIndex) => {
            const depth =
              Number(element.dataset.parallax || 1) * nextParallax;
            const stagger =
              nextFloats.length > 1
                ? (transition * 0.25 * floatIndex) /
                  (nextFloats.length - 1)
                : 0;
            timeline.fromTo(
              element,
              {
                autoAlpha: 0,
                x: (floatIndex % 2 === 0 ? 1 : -1) * 34 * depth,
                y: (floatIndex % 2 === 0 ? 1 : -1) * 40 * depth,
                z: -72 * depth,
                rotationY: floatIndex % 2 === 0 ? -18 : 18,
                rotationZ: floatIndex % 2 === 0 ? -10 : 10,
                scale: 0.72,
              },
              {
                autoAlpha: 1,
                x: 0,
                y: 0,
                z: 0,
                rotationY: 0,
                rotationZ: 0,
                scale: 1,
                duration: transition - stagger,
                ease: "power2.out",
                immediateRender: false,
              },
              segmentStart + stagger,
            );
          });

          plates.forEach((plate) => {
            const plateIndex = Number(plate.dataset.heroFood);
            if (!Number.isInteger(plateIndex) || !slides[plateIndex]) return;

            const startState = getPlateState(
              stage,
              slides,
              plateIndex,
              index,
            );
            const endState = getPlateState(
              stage,
              slides,
              plateIndex,
              index + 1,
            );

            if (plateIndex === index || plateIndex === index + 1) {
              const isOutgoingPlate = plateIndex === index;
              timeline.fromTo(
                plate,
                startState,
                {
                  x: () =>
                    stage.clientWidth * (isOutgoingPlate ? -0.145 : 0.145),
                  y: () => stage.clientHeight * 0.01,
                  z: -12,
                  rotationX: 12,
                  rotationY: isOutgoingPlate ? 10 : -10,
                  rotationZ: isOutgoingPlate ? -3 : 3,
                  scale: 0.82,
                  autoAlpha: 1,
                  zIndex: 4,
                  duration: transition * 0.52,
                  ease: "power1.inOut",
                  immediateRender: false,
                },
                segmentStart,
              );
              timeline.to(
                plate,
                {
                  ...endState,
                  duration: transition * 0.48,
                  ease: "power2.inOut",
                },
                segmentStart + transition * 0.52,
              );
            } else {
              timeline.fromTo(
                plate,
                startState,
                {
                  ...endState,
                  duration: transition,
                  ease: "power2.inOut",
                  immediateRender: false,
                },
                segmentStart,
              );
            }
          });
        }

        const finalSlide = slides[slides.length - 1];
        const finalPlate = plates.find(
          (plate) => Number(plate.dataset.heroFood) === slides.length - 1,
        );
        if (finalPlate && finalSlide) {
          const settings = finalSlide.animation_settings;
          timeline.to(
            finalPlate,
            {
              rotationY: bounded(settings.rotation, 0, 45, 14) * 0.28,
              rotationX: bounded(settings.tilt, 0, 30, 8) * 0.15,
              rotationZ: bounded(settings.rotation, 0, 45, 14) * 0.12,
              scale: bounded(settings.scale, 1, 1.5, 1.06),
              y: () => -stage.clientHeight * 0.018,
              duration: 1,
              ease: "none",
            },
            scenes.length - 1,
          );
        }

        timeline.to({}, { duration: 1 }, scenes.length - 1);
        return () => {
          timeline.scrollTrigger?.kill();
          timeline.kill();
        };
      });

      return () => media.revert();
    }, stage);

    return () => context.revert();
  }, [slides, stageRef]);
}
