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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import {
  SliderSlide,
  useCreateSlide,
  useDeleteSlide,
  useProducts,
  useSliderSlides,
  useUpdateSlide,
} from "@/hooks/useShopData";
import {
  Edit,
  Eye,
  EyeOff,
  ExternalLink,
  Layers,
  MoreHorizontal,
  Plus,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { hasSupportedHeroImageFormat } from "@/utils/heroAssets";

function getBackgroundColorPickerValue(background: string) {
  return background.match(/#[\da-f]{6}\b|#[\da-f]{3}\b/i)?.[0] ?? "#22040c";
}

export default function AdminSlider() {
  const { data: slides = [], isLoading, error } = useSliderSlides(false); // Get all slides including inactive
  const {
    data: catalogProducts = [],
    isLoading: productsLoading,
    error: productsError,
  } = useProducts();
  const createSlide = useCreateSlide();
  const updateSlide = useUpdateSlide();
  const deleteSlide = useDeleteSlide();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<SliderSlide | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [slideFilter, setSlideFilter] = useState<"all" | "active" | "inactive">(
    "all",
  );

  const [formData, setFormData] = useState({
    image: "",
    food_image: null as string | null,
    product_id: null as string | null,
    floating_images: [] as string[],
    heading: "",
    subtitle: "",
    text: "",
    cta_text: "",
    cta_link: "/shop",
    secondary_cta_text: "",
    secondary_cta_link: "",
    text_color: "#ffffff",
    background_color:
      "linear-gradient(135deg, #22040c 0%, #5b0d1b 42%, #8c1929 65%, #1b050b 100%)",
    pattern_style: "seigaiha",
    supporting_heading: "",
    animation_settings: {
      rotation: 14,
      tilt: 8,
      scale: 1.06,
      parallax: 1,
      transition: 0.65,
    },
    sort_order: 0,
    is_active: true,
  });

  const handleEdit = (slide: SliderSlide) => {
    setEditingSlide(slide);
    setFormData({
      image: slide.image || "",
      food_image: slide.food_image || null,
      product_id: slide.product_id || null,
      floating_images: slide.floating_images || [],
      heading: slide.heading || "",
      subtitle: slide.subtitle || "",
      text: slide.text || "",
      cta_text: slide.cta_text || "",
      cta_link: slide.cta_link || "/shop",
      secondary_cta_text: slide.secondary_cta_text || "",
      secondary_cta_link: slide.secondary_cta_link || "",
      text_color: slide.text_color || "#ffffff",
      background_color:
        slide.background_color ||
        "linear-gradient(135deg, #22040c 0%, #5b0d1b 42%, #8c1929 65%, #1b050b 100%)",
      pattern_style: slide.pattern_style || "seigaiha",
      supporting_heading: slide.supporting_heading || "",
      animation_settings: slide.animation_settings || {
        rotation: 14,
        tilt: 8,
        scale: 1.06,
        parallax: 1,
        transition: 0.65,
      },
      sort_order: slide.sort_order || 0,
      is_active: slide.is_active,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteSlide.mutateAsync(deleteId);
    setDeleteId(null);
  };

  const handleToggleActive = async (slide: SliderSlide) => {
    await updateSlide.mutateAsync({
      id: slide.id,
      is_active: !slide.is_active,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.food_image ||
      !hasSupportedHeroImageFormat(formData.food_image)
    ) {
      toast.error("Upload a transparent PNG or WebP main food cutout.");
      return;
    }
    if (
      formData.is_active &&
      !formData.product_id &&
      (!editingSlide || editingSlide.product_id)
    ) {
      toast.error("Link an active hero dish to a catalog product so it appears in the menu.");
      return;
    }
    if (
      formData.floating_images.some(
        (image) => !hasSupportedHeroImageFormat(image),
      )
    ) {
      toast.error("Remove or replace floating images that are not PNG or WebP.");
      return;
    }

    try {
      const slideData = {
        ...formData,
        image: formData.food_image || formData.image,
      };
      if (editingSlide) {
        await updateSlide.mutateAsync({ id: editingSlide.id, ...slideData });
      } else {
        await createSlide.mutateAsync(slideData);
      }
      setIsDialogOpen(false);
      setEditingSlide(null);
      resetForm();
    } catch {
      // Mutation error callbacks show the error toast.
    }
  };

  const resetForm = () => {
    setFormData({
      image: "",
      food_image: null,
      product_id: null,
      floating_images: [],
      heading: "",
      subtitle: "",
      text: "",
      cta_text: "",
      cta_link: "/shop",
      secondary_cta_text: "",
      secondary_cta_link: "",
      text_color: "#ffffff",
      background_color:
        "linear-gradient(135deg, #22040c 0%, #5b0d1b 42%, #8c1929 65%, #1b050b 100%)",
      pattern_style: "seigaiha",
      supporting_heading: "",
      animation_settings: {
        rotation: 14,
        tilt: 8,
        scale: 1.06,
        parallax: 1,
        transition: 0.65,
      },
      sort_order:
        slides.reduce((highest, slide) => Math.max(highest, slide.sort_order), 0) +
        1,
      is_active: true,
    });
  };

  const openCreateDialog = () => {
    setEditingSlide(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const activeSlideCount = slides.filter((slide) => slide.is_active).length;
  const inactiveSlideCount = slides.length - activeSlideCount;
  const filteredSlides = slides.filter(
    (slide) =>
      slideFilter === "all" ||
      (slideFilter === "active" && slide.is_active) ||
      (slideFilter === "inactive" && !slide.is_active),
  );

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-destructive">
          Failed to load slides. Check RLS policies.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 pb-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-muted">
            Homepage content
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-forest sm:text-3xl">
            Hero slider
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Manage the cinematic hero stories, food imagery, palette, and slide visibility.
          </p>
        </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="h-11 shrink-0 rounded-xl bg-brand-gold px-5 font-semibold text-brand-forest shadow-sm transition-colors hover:bg-brand-gold-light"
                onClick={openCreateDialog}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add slide
              </Button>
            </DialogTrigger>
            <DialogContent className="flex max-h-[92vh] w-[calc(100%-1rem)] max-w-2xl flex-col gap-0 overflow-hidden rounded-3xl border-brand-forest/10 bg-white p-0 shadow-2xl sm:w-[calc(100%-2rem)]">
              <DialogHeader className="sr-only">
                <DialogTitle>
                  {editingSlide ? "Edit slide" : "Add a homepage slide"}
                </DialogTitle>
                <DialogDescription>
                  Set the image and content that appear in your homepage slider.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={handleSubmit}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                  <section className="rounded-2xl border border-dashed border-brand-forest/15 bg-brand-cream/35 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <label className="text-xs font-semibold text-brand-forest">
                          Main food image <span className="text-red-600">*</span>
                        </label>
                        <p className="mt-1 text-[11px] leading-4 text-brand-muted">
                          Upload a transparent PNG or WebP sushi cutout. Photos,
                          logos, and unrelated images are not suitable here.
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-brand-muted shadow-sm">
                        Required
                      </span>
                    </div>
                    <ImageUpload
                      value={formData.food_image || ""}
                      transparentOnly
                      onChange={(url) =>
                        setFormData({
                          ...formData,
                          food_image: url || null,
                          image: url || formData.image,
                        })
                      }
                      folder="slider/food"
                      className="mt-3 grid gap-3 sm:grid-cols-[128px_minmax(0,1fr)] sm:items-center"
                    />
                  </section>

                  <section className="space-y-4">
                    <div>
                      <h3 className="text-xs font-semibold text-brand-forest">
                        Hero story
                      </h3>
                      <p className="mt-1 text-[11px] text-brand-muted">
                        The title sits behind the plate; supporting copy stays at
                        the lower-left of the hero.
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="slide-heading"
                        className="text-xs font-semibold text-brand-forest"
                      >
                        Giant centered title <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="slide-heading"
                        type="text"
                        required
                        value={formData.heading}
                        onChange={(e) =>
                          setFormData({ ...formData, heading: e.target.value })
                        }
                        className="input-shop h-11"
                        placeholder="e.g. Salmon"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="slide-subtitle"
                        className="text-xs font-semibold text-brand-forest"
                      >
                        Eyebrow label{" "}
                        <span className="font-normal text-brand-muted">(optional)</span>
                      </label>
                      <input
                        id="slide-subtitle"
                        type="text"
                        value={formData.subtitle}
                        onChange={(e) =>
                          setFormData({ ...formData, subtitle: e.target.value })
                        }
                        className="input-shop h-11"
                        placeholder="e.g. Signature selection"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="slide-supporting-heading"
                        className="text-xs font-semibold text-brand-forest"
                      >
                        Lower-left supporting heading
                      </label>
                      <input
                        id="slide-supporting-heading"
                        type="text"
                        value={formData.supporting_heading}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            supporting_heading: e.target.value,
                          })
                        }
                        className="input-shop h-11"
                        placeholder="Supporting headline"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="slide-description"
                        className="text-xs font-semibold text-brand-forest"
                      >
                        Description
                      </label>
                      <textarea
                        id="slide-description"
                        value={formData.text}
                        onChange={(e) =>
                          setFormData({ ...formData, text: e.target.value })
                        }
                        className="input-shop min-h-20 py-3"
                        placeholder="A short description for this hero story"
                      />
                    </div>
                    <div className="space-y-1.5 rounded-xl border border-brand-forest/10 bg-brand-cream/30 p-3">
                      <label
                        htmlFor="slide-product-id"
                        className="text-xs font-semibold text-brand-forest"
                      >
                        Menu catalog product
                      </label>
                      <p className="text-[11px] leading-4 text-brand-muted">
                        Link this hero dish to an existing product. The Menu
                        uses its catalog image, price, stock, and order details.
                      </p>
                      <select
                        id="slide-product-id"
                        value={formData.product_id || ""}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            product_id: event.target.value || null,
                          })
                        }
                        className="input-shop h-11"
                        disabled={productsLoading || Boolean(productsError)}
                      >
                        <option value="">
                          {productsLoading
                            ? "Loading catalog products..."
                            : "Select a catalog product"}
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
                        <p className="text-[11px] text-brand-muted">
                          Create a catalog product before linking this active
                          hero dish.
                        </p>
                      ) : null}
                    </div>
                  </section>

                  <section className="space-y-4 rounded-2xl border border-brand-forest/[0.08] bg-brand-cream/35 p-4">
                    <div>
                      <h3 className="text-xs font-semibold text-brand-forest">
                        Floating food elements
                      </h3>
                      <p className="mt-1 text-[11px] text-brand-muted">
                        Add transparent sushi or ingredient cutouts only. Each
                        image moves independently around the centered plate.
                        Select multiple files to upload up to 20 at once.
                      </p>
                    </div>
                    <div>
                      <MultiImageUpload
                        values={formData.floating_images}
                        transparentOnly
                        onChange={(floating_images) =>
                          setFormData({ ...formData, floating_images })
                        }
                        folder="slider/floating"
                        maxImages={20}
                      />
                    </div>
                  </section>

                  <section className="space-y-4 rounded-2xl border border-brand-forest/[0.08] bg-white p-4">
                    <div>
                      <h3 className="text-xs font-semibold text-brand-forest">
                        Call to action
                      </h3>
                      <p className="mt-1 text-[11px] text-brand-muted">
                        Add a button to guide customers to a page or collection.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-cta-text"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Button text{" "}
                          <span className="font-normal text-brand-muted">(optional)</span>
                        </label>
                        <input
                          id="slide-cta-text"
                          type="text"
                          value={formData.cta_text}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              cta_text: e.target.value,
                            })
                          }
                          className="input-shop h-11"
                          placeholder="e.g. Shop now"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-cta-link"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Button link{" "}
                          <span className="font-normal text-brand-muted">(optional)</span>
                        </label>
                        <input
                          id="slide-cta-link"
                          type="text"
                          value={formData.cta_link}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              cta_link: e.target.value,
                            })
                          }
                          className="input-shop h-11"
                          placeholder="/shop"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 border-t border-brand-forest/[0.08] pt-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-secondary-cta-text"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Secondary button text
                        </label>
                        <input
                          id="slide-secondary-cta-text"
                          type="text"
                          value={formData.secondary_cta_text}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              secondary_cta_text: e.target.value,
                            })
                          }
                          className="input-shop h-11"
                          placeholder="e.g. Our story"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-secondary-cta-link"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Secondary button link
                        </label>
                        <input
                          id="slide-secondary-cta-link"
                          type="text"
                          value={formData.secondary_cta_link}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              secondary_cta_link: e.target.value,
                            })
                          }
                          className="input-shop h-11"
                          placeholder="/about"
                        />
                      </div>
                    </div>
                  </section>

                  <section className="space-y-4 rounded-2xl border border-brand-forest/[0.08] bg-white p-4">
                    <div>
                      <h3 className="text-xs font-semibold text-brand-forest">
                        Colors and motion
                      </h3>
                      <p className="mt-1 text-[11px] text-brand-muted">
                        Tune the slide palette and scroll animation intensity.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-text-color"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Text color
                        </label>
                        <input
                          id="slide-text-color"
                          type="color"
                          value={formData.text_color}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              text_color: e.target.value,
                            })
                          }
                          className="h-11 w-full rounded-lg border border-brand-forest/10 bg-white p-1"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-background-color"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Hero background color or gradient
                        </label>
                        <p className="text-[11px] leading-4 text-brand-muted">
                          This changes the slide background. Text color above
                          only changes the title and copy.
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[72px_minmax(0,1fr)]">
                          <input
                            id="slide-background-color"
                            aria-label="Choose a solid hero background color"
                            type="color"
                            value={getBackgroundColorPickerValue(
                              formData.background_color,
                            )}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                background_color: e.target.value,
                              })
                            }
                            className="h-11 w-full rounded-lg border border-brand-forest/10 bg-white p-1"
                          />
                          <input
                            type="text"
                            aria-label="Hero background CSS color or gradient"
                            value={formData.background_color}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                background_color: e.target.value,
                              })
                            }
                            className="input-shop h-11"
                            placeholder="#22040c or linear-gradient(...)"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="slide-pattern-style"
                        className="text-xs font-semibold text-brand-forest"
                      >
                        Japanese pattern
                      </label>
                      <select
                        id="slide-pattern-style"
                        value={formData.pattern_style}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pattern_style: e.target.value,
                          })
                        }
                        className="input-shop h-11"
                      >
                        <option value="seigaiha">Seigaiha waves</option>
                        <option value="asanoha">Asanoha geometry</option>
                        <option value="none">No pattern</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-rotation"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Plate rotation (degrees)
                        </label>
                        <input
                          id="slide-rotation"
                          type="number"
                          min="0"
                          max="45"
                          value={formData.animation_settings.rotation}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              animation_settings: {
                                ...formData.animation_settings,
                                rotation: Math.min(
                                  45,
                                  Math.max(0, Number(e.target.value) || 0),
                                ),
                              },
                            })
                          }
                          className="input-shop h-11"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-tilt"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Plate tilt (degrees)
                        </label>
                        <input
                          id="slide-tilt"
                          type="number"
                          min="0"
                          max="30"
                          value={formData.animation_settings.tilt}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              animation_settings: {
                                ...formData.animation_settings,
                                tilt: Math.min(
                                  30,
                                  Math.max(0, Number(e.target.value) || 0),
                                ),
                              },
                            })
                          }
                          className="input-shop h-11"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-scale"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Food scale
                        </label>
                        <input
                          id="slide-scale"
                          type="number"
                          min="1"
                          max="1.5"
                          step="0.01"
                          value={formData.animation_settings.scale}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              animation_settings: {
                                ...formData.animation_settings,
                                scale: Math.min(
                                  1.5,
                                  Math.max(1, Number(e.target.value) || 1),
                                ),
                              },
                            })
                          }
                          className="input-shop h-11"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-parallax"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Parallax depth
                        </label>
                        <input
                          id="slide-parallax"
                          type="number"
                          min="0.25"
                          max="2"
                          step="0.05"
                          value={formData.animation_settings.parallax}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              animation_settings: {
                                ...formData.animation_settings,
                                parallax: Math.min(
                                  2,
                                  Math.max(
                                    0.25,
                                    Number(e.target.value) || 0.25,
                                  ),
                                ),
                              },
                            })
                          }
                          className="input-shop h-11"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="slide-transition"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Entrance transition
                        </label>
                        <input
                          id="slide-transition"
                          type="number"
                          min="0.3"
                          max="0.9"
                          step="0.05"
                          value={formData.animation_settings.transition}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              animation_settings: {
                                ...formData.animation_settings,
                                transition: Math.min(
                                  0.9,
                                  Math.max(
                                    0.3,
                                    Number(e.target.value) || 0.3,
                                  ),
                                ),
                              },
                            })
                          }
                          className="input-shop h-11"
                        />
                      </div>
                    </div>
                  </section>

                  <section className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1.2fr]">
                    <div className="rounded-2xl border border-brand-forest/[0.08] bg-brand-cream/35 p-4">
                      <label
                        htmlFor="slide-sort-order"
                        className="text-xs font-semibold text-brand-forest"
                      >
                        Display order
                      </label>
                      <input
                        id="slide-sort-order"
                        type="number"
                        value={formData.sort_order}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            sort_order: parseInt(e.target.value) || 0,
                          })
                        }
                        className="input-shop mt-2 h-10"
                      />
                      <p className="mt-1.5 text-[10px] text-brand-muted">
                        Lower numbers appear first.
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-brand-forest/[0.08] bg-brand-cream/35 p-4">
                      <div>
                        <label
                          htmlFor="slide-form-active"
                          className="text-xs font-semibold text-brand-forest"
                        >
                          Show on homepage
                        </label>
                        <p className="mt-1 text-[10px] text-brand-muted">
                          Turn off to save this slide without displaying it.
                        </p>
                      </div>
                      <Switch
                        id="slide-form-active"
                        checked={formData.is_active}
                        onCheckedChange={(checked) =>
                          setFormData({ ...formData, is_active: checked })
                        }
                      />
                    </div>
                  </section>
                </div>

                <div className="flex flex-col gap-2 border-t border-brand-forest/[0.08] bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    className="h-10 rounded-xl px-5"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="h-10 rounded-xl bg-brand-gold px-5 font-semibold text-brand-forest hover:bg-brand-gold-light"
                    disabled={createSlide.isPending || updateSlide.isPending}
                  >
                    {editingSlide ? "Save changes" : "Create slide"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
      </header>

      <section
        aria-label="Slider overview"
        className="grid grid-cols-3 gap-2.5 sm:gap-4"
      >
        {[
          {
            label: "Total slides",
            value: slides.length.toLocaleString(),
            note: "Homepage banners",
            icon: <Layers className="h-4 w-4" />,
            color: "bg-sky-50 text-sky-700",
          },
          {
            label: "Active slides",
            value: activeSlideCount.toLocaleString(),
            note: "Visible in the homepage slider",
            icon: <Eye className="h-4 w-4" />,
            color: "bg-emerald-50 text-emerald-700",
          },
          {
            label: "Inactive slides",
            value: inactiveSlideCount.toLocaleString(),
            note: "Saved, but hidden from customers",
            icon: <EyeOff className="h-4 w-4" />,
            color: "bg-amber-50 text-amber-700",
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="min-w-0 rounded-2xl border border-brand-forest/[0.08] bg-white p-3 shadow-[0_5px_22px_rgba(16,44,36,0.035)] sm:p-5"
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${metric.color}`}
            >
              {metric.icon}
            </span>
            <p className="mt-2 truncate text-[10px] font-semibold text-brand-forest/80 sm:text-xs">
              {metric.label}
            </p>
            <p className="mt-0.5 text-lg font-semibold tracking-tight text-brand-forest sm:text-xl">
              {isLoading ? "—" : metric.value}
            </p>
            <p className="mt-1 hidden text-[11px] text-brand-muted sm:block">
              {metric.note}
            </p>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-forest/[0.08] bg-white shadow-[0_8px_28px_rgba(16,44,36,0.045)]">
        <div className="flex flex-col gap-4 border-b border-brand-forest/[0.07] px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-brand-forest">
              Slide library
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              Showing {filteredSlides.length} of {slides.length} slides · ordered
              by display position
            </p>
          </div>
          <div
            aria-label="Filter slides"
            className="flex w-fit max-w-full gap-1 rounded-xl bg-brand-cream/70 p-1"
          >
            <button
              type="button"
              aria-pressed={slideFilter === "all"}
              onClick={() => setSlideFilter("all")}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                slideFilter === "all"
                  ? "bg-brand-forest text-white shadow-sm"
                  : "text-brand-muted hover:text-brand-forest"
              }`}
            >
              All ({slides.length})
            </button>
            <button
              type="button"
              aria-pressed={slideFilter === "active"}
              onClick={() => setSlideFilter("active")}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                slideFilter === "active"
                  ? "bg-brand-forest text-white shadow-sm"
                  : "text-brand-muted hover:text-brand-forest"
              }`}
            >
              Active ({activeSlideCount})
            </button>
            <button
              type="button"
              aria-pressed={slideFilter === "inactive"}
              onClick={() => setSlideFilter("inactive")}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                slideFilter === "inactive"
                  ? "bg-brand-forest text-white shadow-sm"
                  : "text-brand-muted hover:text-brand-forest"
              }`}
            >
              Inactive ({inactiveSlideCount})
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 2xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-brand-forest/[0.07]"
              >
                <div className="aspect-[16/8] animate-pulse bg-brand-cream" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-brand-cream" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-brand-cream/80" />
                  <div className="h-9 animate-pulse rounded-xl bg-brand-cream/70" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredSlides.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 2xl:grid-cols-3">
            {filteredSlides.map((slide) => {
              const slideNumber =
                slides.findIndex((item) => item.id === slide.id) + 1;
              return (
                <article
                  key={slide.id}
                  className={`group overflow-hidden rounded-2xl border border-brand-forest/[0.08] bg-white shadow-[0_5px_22px_rgba(16,44,36,0.035)] transition-all hover:-translate-y-0.5 hover:border-brand-gold-dark/35 hover:shadow-[0_12px_30px_rgba(16,44,36,0.09)] ${
                    slide.is_active ? "" : "opacity-80"
                  }`}
                >
                  <div
                    className="relative aspect-[16/8] overflow-hidden bg-brand-cream"
                    style={{ background: slide.background_color }}
                  >
                    <Image
                      src={slide.food_image || slide.image || "/placeholder.svg"}
                      alt={slide.heading || `Homepage slide ${slideNumber}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1536px) 50vw, 33vw"
                      className={`transition-transform duration-500 group-hover:scale-105 ${
                        slide.food_image ? "object-contain p-6" : "object-cover"
                      }`}
                    />
                    {!slide.food_image && (
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-forest/55 via-transparent to-black/20" />
                    )}
                    <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-brand-forest shadow-sm backdrop-blur">
                      Slide {slideNumber}
                    </span>
                    <span
                      className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold shadow-sm backdrop-blur ${
                        slide.is_active
                          ? "bg-emerald-50/95 text-emerald-800"
                          : "bg-brand-forest/80 text-white"
                      }`}
                    >
                      {slide.is_active ? (
                        <Eye className="h-3 w-3" />
                      ) : (
                        <EyeOff className="h-3 w-3" />
                      )}
                      {slide.is_active ? "Active" : "Inactive"}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Actions for slide ${slideNumber}`}
                          className="absolute right-3 top-3 h-8 w-8 rounded-lg bg-white/90 text-brand-forest shadow-sm backdrop-blur hover:bg-white"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(slide)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit slide
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setDeleteId(slide.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete slide
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="p-4">
                    <h3 className="truncate text-base font-semibold text-brand-forest">
                      {slide.heading || "Image-only banner"}
                    </h3>
                    <p className="mt-1 min-h-5 line-clamp-2 text-xs leading-5 text-brand-muted">
                      {slide.text || "No subtitle added to this slide."}
                    </p>
                    {(slide.cta_text || slide.cta_link) && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {slide.cta_text && (
                          <span className="rounded-lg bg-brand-cream px-2.5 py-1.5 text-[10px] font-semibold text-brand-forest">
                            Button: {slide.cta_text}
                          </span>
                        )}
                        {slide.cta_link && (
                          <span className="inline-flex min-w-0 items-center gap-1 text-[10px] text-brand-muted">
                            <ExternalLink className="h-3 w-3 shrink-0" />
                            <span className="truncate">{slide.cta_link}</span>
                          </span>
                        )}
                      </div>
                    )}
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-brand-forest/[0.08] pt-3">
                      <label
                        htmlFor={`slide-active-${slide.id}`}
                        className="min-w-0 cursor-pointer"
                      >
                        <span className="block text-xs font-semibold text-brand-forest">
                          {slide.is_active ? "Shown on homepage" : "Hidden from homepage"}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-brand-muted">
                          Position {slide.sort_order + 1}
                        </span>
                      </label>
                      <Switch
                        id={`slide-active-${slide.id}`}
                        checked={slide.is_active}
                        disabled={updateSlide.isPending}
                        onCheckedChange={() => handleToggleActive(slide)}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-cream text-brand-forest">
              <Layers className="h-6 w-6" />
            </span>
            <h3 className="font-semibold text-brand-forest">
              {slides.length === 0 ? "No slides yet" : "No slides in this view"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-brand-muted">
              {slides.length === 0
                ? "Add a homepage banner to start building your storefront."
                : "Choose another filter to see more slides."}
            </p>
            {slides.length === 0 ? (
              <Button
                onClick={openCreateDialog}
                className="mt-4 h-10 rounded-xl bg-brand-gold px-4 font-semibold text-brand-forest hover:bg-brand-gold-light"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add first slide
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => setSlideFilter("all")}
                className="mt-4 h-10 rounded-xl"
              >
                Show all slides
              </Button>
            )}
          </div>
        )}
      </section>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Slide</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this slide? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
