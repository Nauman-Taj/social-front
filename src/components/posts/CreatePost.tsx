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
import { useSession } from "@/components/auth/SessionProvider";
import { useCreatedPosts } from "@/components/posts/CreatedPostsProvider";
import { Avatar } from "@/components/shared/Avatar";
import { Button, buttonStyles } from "@/components/shared/Button";
import { apiFetch, isApiEnabled } from "@/lib/api";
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
  file: File;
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
  const { user } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState<SelectedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReadingImage, setIsReadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const trimmedCaption = caption.trim();
  const canShare =
    Boolean(trimmedCaption || image) &&
    !isReadingImage &&
    !isSubmitting &&
    Boolean(user);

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
        file,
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      setError("Please log in to create a post.");
      return;
    }

    if (isReadingImage) {
      return;
    }

    if (!trimmedCaption && !image) {
      setError("Add a caption or a photo before sharing.");
      return;
    }
    if (isApiEnabled() && !trimmedCaption) {
      setError("Add a caption before sharing. The connected API requires one.");
      return;
    }

    const post: Post = {
      id: `local-${Date.now()}`,
      author: {
        id: user.id,
        name: user.name,
        username: user.username,
      },
      caption: trimmedCaption,
      image: image
        ? {
            src: image.previewUrl,
            alt: trimmedCaption
              ? `Photo shared by ${user.name}: ${trimmedCaption}`
              : `Photo shared by ${user.name}`,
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

    if (!isApiEnabled()) {
      addPost(post);
      router.push("/profile");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      let imageSrc: string | undefined;
      if (image) {
        const formData = new FormData();
        formData.append("file", image.file);
        const uploaded = await apiFetch<{ url: string }>("/uploads", {
          method: "POST",
          body: formData,
        });
        imageSrc = uploaded.url;
      }

      await apiFetch<{ post: Post }>("/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caption: trimmedCaption,
          location: location.trim() || undefined,
          imageSrc,
          imageAlt: image ? post.image?.alt : undefined,
          imageWidth: image?.width,
          imageHeight: image?.height,
        }),
      });
      router.push("/profile");
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not share your post. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-card border border-line bg-card shadow-card"
    >
      <header className="flex items-center gap-3 border-b border-line px-4 py-4 sm:px-5">
        <span aria-hidden="true">
          <Avatar name={user?.name ?? "?"} size="md" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">
            {user?.name ?? "Guest"}
          </p>
          <p className="truncate text-xs text-muted">
            {user ? `@${user.username}` : "Log in to share a post"}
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
                  alt="Selected post preview"
                  width={image.width}
                  height={image.height}
                  unoptimized
                  className="max-h-[28rem] w-full bg-app object-contain"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  aria-label="Remove photo"
                  className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-ink/70 text-white transition-colors hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragEnter={() => setDragActive(true)}
              onDragLeave={() => setDragActive(false)}
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDrop={handleDrop}
              className={cn(
                "flex min-h-44 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                dragActive
                  ? "border-primary bg-soft-teal"
                  : "border-line bg-app hover:border-primary/40 hover:bg-soft-teal/50",
              )}
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-soft-teal text-primary">
                <ImagePlus className="size-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium text-ink">
                {isReadingImage ? "Loading image..." : "Add a photo"}
              </span>
              <span className="text-xs text-muted">
                PNG, JPG or WebP, up to 8 MB
              </span>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Choose a photo"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="post-location"
            className="text-sm font-medium text-ink"
          >
            Location <span className="font-normal text-muted">(optional)</span>
          </label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="post-location"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              maxLength={80}
              placeholder="Add a location"
              className="h-11 w-full rounded-xl border border-line bg-app py-2 pl-10 pr-3.5 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-like"
          >
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <span>{error}</span>
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-line px-4 py-4 sm:px-5">
        <Link
          href="/profile"
          className={buttonStyles({ variant: "ghost" })}
        >
          Cancel
        </Link>
        <Button type="submit" disabled={!canShare}>
          {isReadingImage
            ? "Loading..."
            : isSubmitting
              ? "Sharing..."
              : "Share"}
        </Button>
      </div>
    </form>
  );
}
