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
import {
  useActiveTemplate,
  type HomepageSection,
  useCreateHomepageSection,
  useDeleteHomepageSection,
  useBulkUpdateSections,
  useTemplateSections,
  useUpdateSection,
} from "@/hooks/useHomePageTemplates";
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

function getColorPickerValue(value: string, fallback: string) {
  return value.match(/#[\da-f]{6}\b|#[\da-f]{3}\b/i)?.[0] ?? fallback;
}

export default function AdminHomepage() {
  const { data: activeTemplate, isLoading: templateLoading } =
    useActiveTemplate();
  const { data: templateSections = [], isLoading: sectionsLoading } =
    useTemplateSections(activeTemplate?.id);
  const sections = templateSections.filter(
    (section) => section.section_type === "featured_dish_story",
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

  const handleDeleteStory = () => {
    if (!deleteSectionId) return;
    deleteSection.mutate(deleteSectionId);
    setDeleteSectionId(null);
  };

  const handleSave = async () => {
    for (const section of localStories) {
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
          JSON.stringify(original.settings_json) !== JSON.stringify(s.settings_json))
      ) {
        try {
          await updateSection.mutateAsync({
            id: s.id,
            title: s.title,
            subtitle: s.subtitle,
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
          <CardTitle>Sushi Dish Stories</CardTitle>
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
        <h1 className="text-2xl font-bold">Sushi Dish Stories</h1>
        <p className="mt-1 text-muted-foreground">
          Add and arrange the story sections shown below the hero.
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
                            maxImages={5}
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
      <AlertDialog
        open={Boolean(deleteSectionId)}
        onOpenChange={(open) => {
          if (!open) setDeleteSectionId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this dish story?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes this sushi dish story from the homepage.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteStory}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove story
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
