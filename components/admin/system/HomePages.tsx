"use client";

import {
  ImageUpload,
  MultiImageUpload,
} from "@/components/admin/ImageUpload";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import Image from "next/image";
import {
  useActiveTemplate,
  type HomepageSection,
  useCreateHomepageSection,
  useDeleteHomepageSection,
  useBulkUpdateSections,
  useTemplateSections,
  useUpdateSection,
} from "@/hooks/useHomePageTemplates";
import { useProducts } from "@/hooks/useShopData";
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { hasSupportedHeroImageFormat } from "@/utils/heroAssets";

const DISH_STORY_BACKGROUNDS = [
  "linear-gradient(135deg, #76131f 0%, #350911 100%)",
  "linear-gradient(135deg, #0d423c 0%, #071d1c 100%)",
  "linear-gradient(135deg, #423050 0%, #1d1029 100%)",
];

function getStorySetting(
  section: HomepageSection,
  key: string,
  fallback = "",
) {
  const value = section.settings_json?.[key];
  return typeof value === "string" ? value : fallback;
}

function getStoryImages(section: HomepageSection) {
  const images = section.settings_json?.floating_images;
  return Array.isArray(images)
    ? images.filter((image): image is string => typeof image === "string")
    : [];
}

function getStoryProductId(section: HomepageSection) {
  return section.product_source === "product"
    ? section.product_source_value || ""
    : "";
}

function getTableProducts(section: HomepageSection) {
  const products = section.settings_json?.table_products;
  return Array.isArray(products)
    ? products.filter((image): image is string => typeof image === "string")
    : [];
}

function getColorPickerValue(value: string, fallback: string) {
  return value.match(/#[\da-f]{6}\b|#[\da-f]{3}\b/i)?.[0] ?? fallback;
}

export default function AdminHomepage() {
  const { data: activeTemplate, isLoading: templateLoading } =
    useActiveTemplate();
  const {
    data: catalogProducts = [],
    isLoading: productsLoading,
    error: productsError,
  } = useProducts();
  const { data: templateSections = [], isLoading: sectionsLoading } =
    useTemplateSections(activeTemplate?.id);
  const sections = templateSections.filter(
    (section) => section.section_type === "featured_dish_story",
  );
  const tableScene = templateSections.find(
    (section) => section.section_type === "featured_table_scene",
  );
  const heroSortOrder =
    templateSections.find((section) => section.section_type === "hero_slider")
      ?.sort_order ?? 0;
  const bulkUpdate = useBulkUpdateSections();
  const updateSection = useUpdateSection();
  const createSection = useCreateHomepageSection();
  const deleteSection = useDeleteHomepageSection();

  const [storyOrder, setStoryOrder] = useState<string[]>([]);
  const [storyEdits, setStoryEdits] = useState<
    Record<string, Partial<HomepageSection>>
  >({});
  const [deleteSectionId, setDeleteSectionId] = useState<string | null>(null);
  const initialGalleryUrls = useMemo(() => {
    const target =
      sections.find((s) => Array.isArray(s.settings_json?.booking_gallery)) ||
      sections.find((s) => s.section_type === "featured_products") ||
      sections.find((s) => s.section_type === "hero_slider");
    const raw = target?.settings_json?.booking_gallery;
    if (!Array.isArray(raw)) return [];
    return raw
      .map((item: { image?: string }) => item?.image)
      .filter((url): url is string => typeof url === "string" && url.length > 0);
  }, [sections]);
  const [galleryUrls, setGalleryUrls] = useState<string[]>(initialGalleryUrls);
  const [tableSceneEdits, setTableSceneEdits] = useState<
    Partial<HomepageSection>
  >({});
  const localTableScene = tableScene
    ? { ...tableScene, ...tableSceneEdits }
    : null;

  const localStories = useMemo(() => {
    const orderedStories = [
      ...storyOrder
        .map((id) => sections.find((section) => section.id === id))
        .filter((section): section is HomepageSection => Boolean(section)),
      ...sections.filter((section) => !storyOrder.includes(section.id)),
    ];

    return orderedStories.map((story) => ({
      ...story,
      ...storyEdits[story.id],
    }));
  }, [sections, storyEdits, storyOrder]);

  const moveStory = (index: number, direction: "up" | "down") => {
    const newStories = [...localStories];
    const swapIdx = direction === "up" ? index - 1 : index + 1;
    if (swapIdx < 0 || swapIdx >= newStories.length) return;
    [newStories[index], newStories[swapIdx]] = [
      newStories[swapIdx],
      newStories[index],
    ];
    setStoryOrder(newStories.map((story) => story.id));
  };

  const toggleStory = (id: string) => {
    const story = localStories.find((item) => item.id === id);
    if (!story) return;
    setStoryEdits((prev) => ({
      ...prev,
      [id]: { ...prev[id], enabled: !story.enabled },
    }));
  };

  const updateStoryField = (
    id: string,
    field: "title" | "subtitle",
    value: string,
  ) => {
    setStoryEdits((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  const updateStorySetting = (
    id: string,
    key: string,
    value: string | string[],
  ) => {
    const story = localStories.find((item) => item.id === id);
    if (!story) return;
    setStoryEdits((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        settings_json: {
          ...(prev[id]?.settings_json ?? story.settings_json ?? {}),
          [key]: value,
        },
      },
    }));
  };

  const updateStoryProduct = (id: string, productId: string) => {
    setStoryEdits((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        product_source: productId ? "product" : null,
        product_source_value: productId || null,
      },
    }));
  };

  const updateTableScene = (updates: Partial<HomepageSection>) => {
    setTableSceneEdits((previous) => ({
      ...previous,
      ...updates,
      ...(updates.settings_json
        ? {
            settings_json: {
              ...(previous.settings_json ??
                localTableScene?.settings_json ??
                {}),
              ...updates.settings_json,
            },
          }
        : {}),
    }));
  };

  const moveTableProduct = (index: number, direction: "up" | "down") => {
    if (!localTableScene) return;
    const products = getTableProducts(localTableScene);
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= products.length) return;
    [products[index], products[targetIndex]] = [
      products[targetIndex],
      products[index],
    ];
    updateTableScene({ settings_json: { table_products: products } });
  };

  const addTableScene = async () => {
    if (!activeTemplate) {
      toast.error("There is no active homepage template.");
      return;
    }
    if (tableScene) return;

    try {
      await createSection.mutateAsync({
        template_id: activeTemplate.id,
        section_type: "featured_table_scene",
        title: "Every Bite",
        subtitle: "A taste worth gathering for",
        enabled: false,
        sort_order:
          Math.max(
            heroSortOrder,
            ...templateSections.map((section) => section.sort_order),
          ) + 1,
        layout_style: "table",
        product_source: null,
        product_source_value: null,
        settings_json: { table_products: [] },
      });
    } catch {
      return;
    }
  };

  const handleSaveTableScene = async () => {
    if (!localTableScene) return;
    const products = getTableProducts(localTableScene);
    if (!localTableScene.title.trim()) {
      toast.error("Add a title for the table experience.");
      return;
    }
    if (localTableScene.enabled && products.length === 0) {
      toast.error("Upload at least one transparent dish image before enabling.");
      return;
    }
    if (products.some((image) => !hasSupportedHeroImageFormat(image))) {
      toast.error("Use transparent PNG or WebP images for the table dishes.");
      return;
    }

    try {
      await updateSection.mutateAsync({
        id: localTableScene.id,
        title: localTableScene.title,
        subtitle: localTableScene.subtitle,
        enabled: localTableScene.enabled,
        sort_order:
          Math.max(
            heroSortOrder,
            ...sections.map((section) => section.sort_order),
          ) + 1,
        settings_json: {
          ...(localTableScene.settings_json ?? {}),
          table_products: products,
        },
      });
      setTableSceneEdits({});
      toast.success("Table experience saved.");
    } catch {
      return;
    }
  };

  const addDishStory = () => {
    if (!activeTemplate) {
      toast.error("There is no active homepage template.");
      return;
    }

    const insertOrder =
      Math.max(heroSortOrder, ...localStories.map((story) => story.sort_order)) + 1;
    createSection.mutate({
      template_id: activeTemplate.id,
      section_type: "featured_dish_story",
      title: "New Dish Story",
      subtitle: "Signature dish",
      enabled: false,
      sort_order: insertOrder,
      layout_style: "story",
      product_source: null,
      product_source_value: null,
      settings_json: {
        food_image: "",
        floating_images: [],
        description: "",
        background_color:
          DISH_STORY_BACKGROUNDS[
            localStories.length % DISH_STORY_BACKGROUNDS.length
          ],
        text_color: "#fff4e5",
        accent_color: "#edbd72",
        cta_text: "Explore dish",
        cta_link: "/menu",
        image_side: "left",
      },
    });
  };

  const handleDeleteSection = () => {
    if (!deleteSectionId) return;
    deleteSection.mutate(deleteSectionId);
    if (deleteSectionId === tableScene?.id) setTableSceneEdits({});
    setDeleteSectionId(null);
  };

  const handleSave = async () => {
    for (const section of localStories) {
      const original = sections.find((item) => item.id === section.id);
      if (
        section.enabled &&
        (!original || !original.enabled) &&
        !getStoryProductId(section)
      ) {
        toast.error(
          `Link "${section.title}" to a catalog product before showing it on the homepage.`,
        );
        return;
      }
      if (!section.enabled) continue;
      const foodImage = getStorySetting(section, "food_image");
      if (!hasSupportedHeroImageFormat(foodImage)) {
        toast.error(`Upload a transparent food cutout for "${section.title}".`);
        return;
      }
      if (
        getStoryImages(section).some(
          (image) => !hasSupportedHeroImageFormat(image),
        )
      ) {
        toast.error(
          `Remove unsupported floating images from "${section.title}".`,
        );
        return;
      }
    }

    try {
      if (localStories.length > 0) {
        await bulkUpdate.mutateAsync(
          localStories.map((story, index) => ({
            id: story.id,
            sort_order: heroSortOrder + index + 1,
            enabled: story.enabled,
          })),
        );
      }
    } catch {
      return;
    }

    for (const s of localStories) {
      const original = sections.find((o) => o.id === s.id);
      if (
        original &&
        (original.title !== s.title ||
          original.subtitle !== s.subtitle ||
          original.product_source !== s.product_source ||
          original.product_source_value !== s.product_source_value ||
          JSON.stringify(original.settings_json) !== JSON.stringify(s.settings_json))
      ) {
        try {
          await updateSection.mutateAsync({
            id: s.id,
            title: s.title,
            subtitle: s.subtitle,
            product_source: s.product_source,
            product_source_value: s.product_source_value,
            settings_json: s.settings_json,
          });
        } catch {
          return;
        }
      }
    }
    toast.success("Dish stories saved!");
  };

  if (templateLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!activeTemplate) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Homepage Stories &amp; Table Scene</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          No active homepage template is configured.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Homepage Stories &amp; Table Scene</h1>
        <p className="mt-1 text-muted-foreground">
          Manage the hero-following dish stories and the scroll-driven table
          scene near the footer.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Story Sections</CardTitle>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              onClick={addDishStory}
              disabled={
                sectionsLoading ||
                createSection.isPending ||
                bulkUpdate.isPending
              }
              size="sm"
              variant="outline"
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Dish Story
            </Button>
            <Button
              onClick={handleSave}
              disabled={bulkUpdate.isPending || updateSection.isPending}
              size="sm"
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              {bulkUpdate.isPending || updateSection.isPending
                ? "Saving..."
                : "Save Stories"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {sectionsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : localStories.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No dish stories yet. Select “Add Dish Story” to create one.
            </p>
          ) : (
            <div className="space-y-2">
              {localStories.map((section, index) => {
                const storyBackground = getStorySetting(
                  section,
                  "background_color",
                  "#76131f",
                );
                const storyTextColor = getStorySetting(
                  section,
                  "text_color",
                  "#fff4e5",
                );
                const storyAccentColor = getStorySetting(
                  section,
                  "accent_color",
                  "#edbd72",
                );

                return (
                  <div
                    key={section.id}
                    className={`border rounded-lg p-4 transition-all ${
                      section.enabled
                        ? "bg-card border-border"
                        : "bg-muted/30 border-border/50 opacity-80"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          aria-label={`Move ${section.title} up`}
                          onClick={() => moveStory(index, "up")}
                          disabled={index === 0}
                          className="p-0.5 hover:bg-secondary rounded disabled:opacity-30"
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Move ${section.title} down`}
                          onClick={() => moveStory(index, "down")}
                          disabled={index === localStories.length - 1}
                          className="p-0.5 hover:bg-secondary rounded disabled:opacity-30"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            Story {index + 1}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <Input
                            value={section.title}
                            onChange={(e) =>
                              updateStoryField(
                                section.id,
                                "title",
                                e.target.value,
                              )
                            }
                            placeholder="Section title"
                            className="h-8 text-sm"
                          />
                          <Input
                            value={section.subtitle || ""}
                            onChange={(e) =>
                              updateStoryField(
                                section.id,
                                "subtitle",
                                e.target.value,
                              )
                            }
                            placeholder="Eyebrow label"
                            className="h-8 text-sm"
                          />
                          <Input
                            value={getStorySetting(
                              section,
                              "watermark_text",
                              section.title,
                            )}
                            onChange={(e) =>
                              updateStorySetting(
                                section.id,
                                "watermark_text",
                                e.target.value,
                              )
                            }
                            placeholder="Background watermark title"
                            aria-label={`Watermark title for ${section.title}`}
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${section.title}`}
                          onClick={() => setDeleteSectionId(section.id)}
                          className="h-8 w-8 text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Switch
                          checked={section.enabled}
                          onCheckedChange={() => toggleStory(section.id)}
                          aria-label={`Show ${section.title}`}
                        />
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 border-t pt-4 lg:grid-cols-2">
                        <div className="space-y-2 rounded-lg border p-3 lg:col-span-2">
                          <label
                            htmlFor={`story-product-${section.id}`}
                            className="text-xs font-semibold"
                          >
                            Link to menu product
                          </label>
                          <p className="text-[11px] text-muted-foreground">
                            Choose an existing catalog item. Its current price,
                            stock, and order details are used on the Menu page.
                          </p>
                          <select
                            id={`story-product-${section.id}`}
                            value={getStoryProductId(section)}
                            onChange={(event) =>
                              updateStoryProduct(section.id, event.target.value)
                            }
                            disabled={productsLoading || Boolean(productsError)}
                            className="input-shop h-10"
                          >
                            <option value="">
                              {productsLoading
                                ? "Loading catalog products..."
                                : "Not linked to a menu product"}
                            </option>
                            {catalogProducts.map((product) => (
                              <option key={product.id} value={product.id}>
                                {product.name}
                                {product.sku ? ` — ${product.sku}` : ""}
                              </option>
                            ))}
                          </select>
                          {productsError ? (
                            <p role="alert" className="text-[11px] text-destructive">
                              Could not load catalog products:{" "}
                              {productsError instanceof Error
                                ? productsError.message
                                : "Unknown error"}
                            </p>
                          ) : catalogProducts.length === 0 && !productsLoading ? (
                            <p className="text-[11px] text-muted-foreground">
                              Create a catalog product before linking this dish.
                            </p>
                          ) : null}
                        </div>

                        <div className="space-y-2 rounded-lg border p-3">
                          <div>
                            <label className="text-xs font-semibold">
                              Main sushi cutout
                            </label>
                            <p className="text-[11px] text-muted-foreground">
                              Transparent PNG or WebP only.
                            </p>
                          </div>
                          <ImageUpload
                            value={getStorySetting(section, "food_image")}
                            onChange={(url) =>
                              updateStorySetting(
                                section.id,
                                "food_image",
                                url,
                              )
                            }
                            folder="homepage/dish-stories"
                            transparentOnly
                          />
                        </div>

                        <div className="space-y-2 rounded-lg border p-3">
                          <label className="text-xs font-semibold">
                            Floating ingredients
                          </label>
                          <p className="text-[11px] text-muted-foreground">
                            Add up to 20 transparent PNG or WebP cutouts.
                          </p>
                          <MultiImageUpload
                            values={getStoryImages(section)}
                            onChange={(images) =>
                              updateStorySetting(
                                section.id,
                                "floating_images",
                                images,
                              )
                            }
                            folder="homepage/dish-floating"
                            maxImages={20}
                            transparentOnly
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-semibold">
                            Description
                          </label>
                          <textarea
                            value={getStorySetting(section, "description")}
                            onChange={(e) =>
                              updateStorySetting(
                                section.id,
                                "description",
                                e.target.value,
                              )
                            }
                            className="input-shop min-h-24"
                            placeholder="Describe this dish"
                          />
                          <label className="text-xs font-semibold">
                            Image position
                          </label>
                          <select
                            value={getStorySetting(
                              section,
                              "image_side",
                              "left",
                            )}
                            onChange={(e) =>
                              updateStorySetting(
                                section.id,
                                "image_side",
                                e.target.value,
                              )
                            }
                            className="input-shop h-10"
                          >
                            <option value="left">Image on left</option>
                            <option value="right">Image on right</option>
                          </select>
                        </div>

                        <div className="space-y-3">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                              <label className="text-xs font-semibold">
                                Background color
                              </label>
                              <div className="grid grid-cols-[52px_minmax(0,1fr)] gap-2">
                                <input
                                  type="color"
                                  aria-label="Choose section background color"
                                  value={getColorPickerValue(
                                    storyBackground,
                                    "#76131f",
                                  )}
                                  onChange={(e) =>
                                    updateStorySetting(
                                      section.id,
                                      "background_color",
                                      e.target.value,
                                    )
                                  }
                                  className="h-10 w-full rounded border p-1"
                                />
                                <Input
                                  value={storyBackground}
                                  aria-label="Section background color or gradient"
                                  onChange={(e) =>
                                    updateStorySetting(
                                      section.id,
                                      "background_color",
                                      e.target.value,
                                    )
                                  }
                                  className="h-10 text-xs"
                                  placeholder="#76131f or linear-gradient(...)"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-xs font-semibold">
                                  Text color
                                </label>
                                <input
                                  type="color"
                                  value={getColorPickerValue(
                                    storyTextColor,
                                    "#fff4e5",
                                  )}
                                  onChange={(e) =>
                                    updateStorySetting(
                                      section.id,
                                      "text_color",
                                      e.target.value,
                                    )
                                  }
                                  className="h-10 w-full rounded border p-1"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-xs font-semibold">
                                  Accent color
                                </label>
                                <input
                                  type="color"
                                  value={getColorPickerValue(
                                    storyAccentColor,
                                    "#edbd72",
                                  )}
                                  onChange={(e) =>
                                    updateStorySetting(
                                      section.id,
                                      "accent_color",
                                      e.target.value,
                                    )
                                  }
                                  className="h-10 w-full rounded border p-1"
                                />
                              </div>
                            </div>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            <Input
                              value={getStorySetting(section, "cta_text")}
                              onChange={(e) =>
                                updateStorySetting(
                                  section.id,
                                  "cta_text",
                                  e.target.value,
                                )
                              }
                              placeholder="Button text"
                            />
                            <Input
                              value={getStorySetting(section, "cta_link", "/menu")}
                              onChange={(e) =>
                                updateStorySetting(
                                  section.id,
                                  "cta_link",
                                  e.target.value,
                                )
                              }
                              placeholder="/menu"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg">Scroll Table Experience</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Add a title and transparent dish images. They will arrive around
              the table one at a time as visitors scroll.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {localTableScene && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove scroll table experience"
                  onClick={() => setDeleteSectionId(localTableScene.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <Switch
                  checked={localTableScene.enabled}
                  onCheckedChange={(enabled) => updateTableScene({ enabled })}
                  aria-label="Show scroll table experience"
                />
              </>
            )}
            {localTableScene ? (
              <Button
                onClick={handleSaveTableScene}
                disabled={updateSection.isPending}
                size="sm"
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                {updateSection.isPending ? "Saving..." : "Save Table"}
              </Button>
            ) : (
              <Button
                onClick={addTableScene}
                disabled={sectionsLoading || createSection.isPending}
                size="sm"
                variant="outline"
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Table Scene
              </Button>
            )}
          </div>
        </CardHeader>
        {localTableScene && (
          <CardContent className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="table-scene-title"
                  className="text-xs font-semibold"
                >
                  Main title
                </label>
                <Input
                  id="table-scene-title"
                  value={localTableScene.title}
                  onChange={(event) =>
                    updateTableScene({ title: event.target.value })
                  }
                  placeholder="Every Bite"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="table-scene-subtitle"
                  className="text-xs font-semibold"
                >
                  Small heading
                </label>
                <Input
                  id="table-scene-subtitle"
                  value={localTableScene.subtitle ?? ""}
                  onChange={(event) =>
                    updateTableScene({ subtitle: event.target.value })
                  }
                  placeholder="A taste worth gathering for"
                />
              </div>
            </div>

            <div className="space-y-3 rounded-lg border p-4">
              <div>
                <p className="text-sm font-semibold">Table dishes</p>
                <p className="text-xs text-muted-foreground">
                  Upload transparent PNG or WebP cutouts. Their order controls
                  the scroll sequence.
                </p>
              </div>
              <MultiImageUpload
                values={getTableProducts(localTableScene)}
                onChange={(images) =>
                  updateTableScene({
                    settings_json: { table_products: images },
                  })
                }
                folder="homepage/table-experience"
                maxImages={8}
                transparentOnly
              />
              {getTableProducts(localTableScene).length > 1 && (
                <div className="space-y-2 border-t pt-3">
                  {getTableProducts(localTableScene).map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className="flex items-center gap-3 rounded-md border p-2"
                    >
                      <Image
                        src={image}
                        alt=""
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded bg-muted object-contain"
                      />
                      <span className="flex-1 text-sm">
                        Scroll dish {index + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Move dish ${index + 1} up`}
                        disabled={index === 0}
                        onClick={() => moveTableProduct(index, "up")}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Move dish ${index + 1} down`}
                        disabled={
                          index ===
                          getTableProducts(localTableScene).length - 1
                        }
                        onClick={() => moveTableProduct(index, "down")}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg">3D Gallery Images</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Upload and manage images shown in the 3D Gallery carousel on the homepage.
            </p>
          </div>
          <Button
            size="sm"
            className="gap-2"
            disabled={updateSection.isPending || sections.length === 0}
            onClick={async () => {
              const targetSection =
                sections.find((s) => Array.isArray(s.settings_json?.booking_gallery)) ||
                sections.find((s) => s.section_type === "featured_products") ||
                sections.find((s) => s.section_type === "hero_slider") ||
                sections[0];
              if (!targetSection) {
                toast.error("Please add at least one homepage section first.");
                return;
              }
              try {
                const galleryPayload = galleryUrls.map((url, idx) => ({
                  id: `gallery-${idx}-${Date.now()}`,
                  image: url,
                  alt: `Gallery image ${idx + 1}`,
                  is_active: true,
                  sort_order: idx,
                }));
                await updateSection.mutateAsync({
                  id: targetSection.id,
                  settings_json: {
                    ...(targetSection.settings_json || {}),
                    booking_gallery: galleryPayload,
                  },
                });
                toast.success("Gallery images saved!");
              } catch {
                toast.error("Failed to save gallery images.");
              }
            }}
          >
            <Save className="h-4 w-4" />
            {updateSection.isPending ? "Saving..." : "Save Gallery"}
          </Button>
        </CardHeader>
        <CardContent>
          <MultiImageUpload
            values={galleryUrls}
            onChange={setGalleryUrls}
            folder="gallery"
            maxImages={500}
          />
        </CardContent>
      </Card>

      <AlertDialog
        open={Boolean(deleteSectionId)}
        onOpenChange={(open) => {
          if (!open) setDeleteSectionId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this homepage section?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the selected section and its homepage settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSection}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove section
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
