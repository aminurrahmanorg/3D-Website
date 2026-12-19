import { GalleryStage } from "@/components/main/GalleryStage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Explore our interactive 3D food and dining gallery.",
};

export default function GalleryPage() {
  return <GalleryStage />;
}
