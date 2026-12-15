"use client";

import type { HomepageSection } from "@/hooks/useHomePageTemplates";
import type { SliderSlide } from "@/hooks/useShopData";
import { DishStorySection } from "@/components/main/home/DishStorySection";
import { HeroSection } from "@/components/main/home/HeroSection";
import { RevealSection } from "@/components/main/home/RevealSection";
import { TableExperienceSection } from "@/components/main/home/TableExperienceSection";

export function DefaultHomepage({
  sections,
  initialSlides,
}: {
  sections: HomepageSection[];
  initialSlides?: SliderSlide[];
}) {
  const stories = sections
    .filter(
      (section) =>
        section.enabled && section.section_type === "featured_dish_story",
    )
    .sort((a, b) => a.sort_order - b.sort_order);
  const tableScenes = sections
    .filter(
      (section) =>
        section.enabled && section.section_type === "featured_table_scene",
    )
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <>
      <HeroSection initialSlides={initialSlides} />
      {stories.map((section, index) => (
        <RevealSection
          key={section.id}
          direction={index % 2 === 0 ? "left" : "right"}
        >
          <DishStorySection section={section} />
        </RevealSection>
      ))}
      {tableScenes.map((section) => (
        <TableExperienceSection key={section.id} section={section} />
      ))}
    </>
  );
}
