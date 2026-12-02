"use client";

import { ImagePlus, MapPin, TriangleAlert, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { useCreatedPosts } from "@/components/posts/CreatedPostsProvider";
import { Avatar } from "@/components/shared/Avatar";
import { Button, buttonStyles } from "@/components/shared/Button";
import { currentUser } from "@/data/users";
import { cn } from "@/lib/utils";
import type { Post } from "@/types/post";

const MAX_CAPTION_LENGTH = 2200;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

interface SelectedImage {
  previewUrl: string;
  width: number;
  height: number;
}

function readImageDimensions(
  file: File,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new window.Image();

    image.onload = () => {
      const dimensions = {
        width: image.naturalWidth || 1200,
        height: image.naturalHeight || 1200,
      };
      URL.revokeObjectURL(url);
      resolve(dimensions);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image"));
    };

    image.src = url;
  });
}

export function CreatePost() {
  const router = useRouter();
  const { addPost } = useCreatedPosts();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState<SelectedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReadingImage, setIsReadingImage] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const trimmedCaption = caption.trim();
  const canShare = Boolean(trimmedCaption || image) && !isReadingImage;

  async function selectFile(file: File | undefined) {
    if (!file) {
      return;
    }

    setError(null);

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError("Choose a PNG, JPG or WebP image.");
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError("That image is larger than 8 MB. Choose a smaller file.");
      return;
    }

    setIsReadingImage(true);

    try {
      const dimensions = await readImageDimensions(file);

      if (image) {
        URL.revokeObjectURL(image.previewUrl);
      }

      setImage({
        previewUrl: URL.createObjectURL(file),
        ...dimensions,
      });
    } catch {
      setError("We couldn't read that image. Try a different file.");
    } finally {
      setIsReadingImage(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    void selectFile(file);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setDragActive(false);
    void selectFile(event.dataTransfer.files?.[0]);
  }

  function removeImage() {
    if (image) {
      URL.revokeObjectURL(image.previewUrl);
    }

    setImage(null);
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isReadingImage) {
      return;
    }

    if (!trimmedCaption && !image) {
      setError("Add a caption or a photo before sharing.");
      return;
    }

    const post: Post = {
      id: `local-${Date.now()}`,
      author: {
        id: currentUser.id,
        name: currentUser.name,
        username: currentUser.username,
      },
      caption: trimmedCaption,
      image: image
        ? {
            src: image.previewUrl,
            alt: trimmedCaption
              ? `Photo shared by ${currentUser.name}: ${trimmedCaption}`
              : `Photo shared by ${currentUser.name}`,
            width: image.width,
            height: image.height,
          }
        : undefined,
      location: location.trim() || undefined,
      createdAt: new Date().toISOString(),
      likes: 0,
      liked: false,
      shares: 0,
      comments: [],
    };

    addPost(post);
    router.push("/profile");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-card border border-line bg-card shadow-card"
    >
      <header className="flex items-center gap-3 border-b border-line px-4 py-4 sm:px-5">
        <span aria-hidden="true">
          <Avatar name={currentUser.name} size="md" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">
            {currentUser.name}
          </p>
          <p className="truncate text-xs text-muted">
            @{currentUser.username}
          </p>
        </div>
      </header>

      <div className="space-y-5 px-4 py-5 sm:px-5">
        <div className="space-y-1.5">
          <label
            htmlFor="post-caption"
            className="text-sm font-medium text-ink"
          >
            Caption
          </label>
          <textarea
            id="post-caption"
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            maxLength={MAX_CAPTION_LENGTH}
            rows={4}
            placeholder="What are you sharing today?"
            aria-describedby="post-caption-hint"
            className="w-full resize-y rounded-xl border border-line bg-app px-3.5 py-3 text-sm leading-6 text-ink outline-none transition-colors placeholder:text-muted focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20"
          />
          <p
            id="post-caption-hint"
            className="text-right text-xs text-muted"
          >
            {caption.length.toLocaleString("en-US")} /{" "}
            {MAX_CAPTION_LENGTH.toLocaleString("en-US")}
          </p>
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium text-ink">Photo</span>

          {image ? (
            <div className="overflow-hidden rounded-xl border border-line bg-app">
              <div className="relative">
                <Image
                  src={image.previewUrl}
                  alt="Selected photo preview"
                  width={image.width}
                  height={image.height}
                  sizes="(max-width: 640px) 100vw, 600px"
                  className="max-h-[420px] w-full object-contain"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  aria-label="Remove selected photo"
                  className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full bg-ink/60 text-white backdrop-blur-sm transition-colors hover:bg-ink/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-line px-3 py-2.5">
                <p className="truncate text-xs text-muted">
                  {image.width} × {image.height} px
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-soft-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  Change photo
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              aria-describedby="post-photo-hint"
              className={cn(
                "flex w-full flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                dragActive
                  ? "border-primary bg-soft-teal"
                  : "border-line bg-app hover:border-primary/40 hover:bg-soft-teal/60",
              )}
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-card text-primary shadow-sm">
                <ImagePlus className="size-5" aria-hidden="true" />
              </span>
              <span className="mt-3 text-sm font-medium text-ink">
                {isReadingImage ? "Reading photo…" : "Add a photo"}
              </span>
              <span id="post-photo-hint" className="mt-1 text-xs text-muted">
                Click to browse or drag an image here. PNG, JPG or WebP up to
                8 MB.
              </span>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
            tabIndex={-1}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="post-location"
            className="flex items-center gap-1.5 text-sm font-medium text-ink"
          >
            <MapPin className="size-4 text-muted" aria-hidden="true" />
            Location
            <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="post-location"
            type="text"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            maxLength={80}
            placeholder="Add a place"
            className="h-11 w-full rounded-xl border border-line bg-app px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="flex items-start gap-2 text-sm font-medium text-ink"
          >
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0 text-like"
              aria-hidden="true"
            />
            {error}
          </p>
        ) : null}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-app/60 px-4 py-4 sm:px-5">
        <p className="text-xs leading-5 text-muted">
          New posts stay in this browser session and reset on reload.
        </p>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/"
            className={buttonStyles({ variant: "secondary", size: "sm" })}
          >
            Cancel
          </Link>
          <Button type="submit" size="sm" disabled={!canShare}>
            Share post
          </Button>
        </div>
      </footer>
    </form>
  );
}
