import { Button } from "@/components/ui/button";
import { createClient } from "@/utils/supabase/client";
import { Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  className?: string;
  transparentOnly?: boolean;
}

async function containsTransparency(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Unable to inspect image transparency.");

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let hasVisiblePixels = false;
    let hasTransparentPixels = false;
    for (let index = 3; index < pixels.length; index += 4) {
      if (pixels[index] > 0) hasVisiblePixels = true;
      if (pixels[index] < 255) hasTransparentPixels = true;
    }
    return hasVisiblePixels && hasTransparentPixels;
  } finally {
    bitmap.close();
  }
}

export function ImageUpload({
  value,
  onChange,
  folder = "general",
  className,
  transparentOnly = false,
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isTransparentFormat =
      file.type === "image/png" || file.type === "image/webp";
    if (
      transparentOnly
        ? !isTransparentFormat
        : !file.type.startsWith("image/")
    ) {
      toast.error(
        transparentOnly
          ? "Choose a transparent PNG or WebP cutout."
          : "Please select an image file",
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    if (transparentOnly) {
      try {
        if (!(await containsTransparency(file))) {
          toast.error("This image has no transparent background. Choose a cutout.");
          return;
        }
      } catch (error) {
        toast.error(
          error instanceof Error
            ? `Could not verify image transparency: ${error.message}`
            : "Could not verify image transparency.",
        );
        return;
      }
    }

    setIsUploading(true);

    try {
      const fileExt = transparentOnly
        ? file.type === "image/png"
          ? "png"
          : "webp"
        : file.name.split(".").pop();
      const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("shop-images")
        .upload(fileName, file);

      if (uploadError) {
        throw uploadError;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("shop-images").getPublicUrl(fileName);

      onChange(publicUrl);
      toast.success("Image uploaded successfully");
    } catch (error: unknown) {
      console.error("Upload error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to upload image",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = () => {
    onChange("");
  };

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept={transparentOnly ? "image/png,image/webp" : "image/*"}
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="relative inline-block">
          <Image
            src={value}
            alt="Uploaded"
            height={128}
            width={128}
            className={`h-32 w-32 rounded-lg border border-border ${
              transparentOnly ? "bg-brand-forest object-contain p-2" : "object-cover"
            }`}
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 hover:opacity-80"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="h-32 w-32 flex flex-col items-center justify-center gap-2 border-dashed"
        >
          {isUploading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <>
              <Upload className="h-6 w-6" />
              <span className="text-xs">Upload Image</span>
            </>
          )}
        </Button>
      )}

      {!transparentOnly && (
        <div className="mt-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste image URL"
            className="input-shop text-sm"
          />
        </div>
      )}
    </div>
  );
}

interface MultiImageUploadProps {
  values: string[];
  onChange: (urls: string[]) => void;
  folder?: string;
  maxImages?: number;
  transparentOnly?: boolean;
}

export function MultiImageUpload({
  values,
  onChange,
  folder = "products",
  maxImages = 5,
  transparentOnly = false,
}: MultiImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remainingSlots = maxImages - values.length;
    if (files.length > remainingSlots) {
      toast.error(`You can only add ${remainingSlots} more image(s)`);
      return;
    }

    setIsUploading(true);
    const newUrls: string[] = [];

    try {
      for (const file of files) {
        const isTransparentFormat =
          file.type === "image/png" || file.type === "image/webp";
        if (
          transparentOnly
            ? !isTransparentFormat
            : !file.type.startsWith("image/")
        ) {
          toast.error(
            transparentOnly
              ? `${file.name}: choose a transparent PNG or WebP cutout.`
              : `${file.name}: choose an image file.`,
          );
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name}: image must be less than 5MB.`);
          continue;
        }
        if (transparentOnly) {
          try {
            if (!(await containsTransparency(file))) {
              toast.error(`${file.name}: image has no transparent background.`);
              continue;
            }
          } catch (error) {
            toast.error(
              error instanceof Error
                ? `${file.name}: could not verify transparency: ${error.message}`
                : `${file.name}: could not verify image transparency.`,
            );
            continue;
          }
        }

        const fileExt = transparentOnly
          ? file.type === "image/png"
            ? "png"
            : "webp"
          : file.name.split(".").pop();
        const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("shop-images")
          .upload(fileName, file);

        if (uploadError) {
          toast.error(`${file.name}: ${uploadError.message}`);
          continue;
        }
        const {
          data: { publicUrl },
        } = supabase.storage.from("shop-images").getPublicUrl(fileName);
        newUrls.push(publicUrl);
      }

      if (newUrls.length > 0) {
        onChange([...values, ...newUrls]);
        toast.success(`${newUrls.length} image(s) uploaded`);
      }
    } catch (error: unknown) {
      toast.error(
        error instanceof Error
          ? `Failed to upload some images: ${error.message}`
          : "Failed to upload some images.",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = (index: number) => {
    const newValues = values.filter((_, i) => i !== index);
    onChange(newValues);
  };

  const handleUrlAdd = (url: string) => {
    if (url && values.length < maxImages) {
      onChange([...values, url]);
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept={transparentOnly ? "image/png,image/webp" : "image/*"}
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex flex-wrap gap-3">
        {values.map((url, index) => (
          <div key={index} className="relative">
            <Image
              src={url}
              alt={`Image ${index + 1}`}
              height={128}
              width={128}
              className={`h-24 w-24 rounded-lg border border-border ${
                transparentOnly
                  ? "bg-brand-forest object-contain p-2"
                  : "object-cover"
              }`}
            />
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 hover:opacity-80"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        {values.length < maxImages && (
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="h-24 w-24 flex flex-col items-center justify-center gap-1 border-dashed"
          >
            {isUploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Upload className="h-5 w-5" />
                <span className="text-xs">Add</span>
              </>
            )}
          </Button>
        )}
      </div>

      {!transparentOnly && (
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Or paste image URL and press Enter"
            className="input-shop text-sm flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const input = e.target as HTMLInputElement;
                handleUrlAdd(input.value);
                input.value = "";
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
