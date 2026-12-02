"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Loader2, Pause, Play, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Avatar } from "@/components/shared/Avatar";
import { RelativeTime } from "@/components/shared/RelativeTime";
import { cn } from "@/lib/utils";
import type { Story, StoryDirection } from "@/types/story";

interface StoryViewerProps {
  stories: Story[];
  activeIndex: number;
  direction: StoryDirection;
  onSelect: (index: number) => void;
  onClose: () => void;
}

export const STORY_DURATION = 5000;

const SWIPE_THRESHOLD = 64;
const MAX_DRAG = 140;

/**
 * Full-screen story viewer for a single creator. Each creator gets a fresh
 * modal; moving forward enters from the right, moving back from the left.
 * Touch users can swipe in the matching direction, with a small lean that
 * follows the finger. Stories advance automatically once the image is ready.
 */
export function StoryViewer({
  stories,
  activeIndex,
  direction,
  onSelect,
  onClose,
}: StoryViewerProps) {
  const story = stories[activeIndex];
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    pointerId: number;
  } | null>(null);
  const draggingRef = useRef(false);
  const deadlineRef = useRef<number | null>(null);
  const pausedAtRef = useRef<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [paused, setPaused] = useState(false);
  const nextStory =
    activeIndex < stories.length - 1 ? stories[activeIndex + 1] : null;

  const goNext = useCallback(() => {
    if (activeIndex === stories.length - 1) {
      onClose();
      return;
    }

    onSelect(activeIndex + 1);
  }, [activeIndex, stories.length, onSelect, onClose]);

  const goPrev = useCallback(() => {
    if (activeIndex > 0) {
      onSelect(activeIndex - 1);
    }
  }, [activeIndex, onSelect]);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    // A cached image can finish before React attaches onLoad.
    if (imageRef.current?.complete) {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const appShell = document.getElementById("app-shell");

    if (appShell) {
      appShell.inert = true;
    }

    return () => {
      document.body.style.overflow = previousOverflow;

      if (appShell) {
        appShell.inert = false;
      }
    };
  }, []);

  function togglePaused() {
    const now = Date.now();

    if (paused) {
      if (deadlineRef.current !== null && pausedAtRef.current !== null) {
        deadlineRef.current += now - pausedAtRef.current;
      }

      pausedAtRef.current = null;
      setPaused(false);
      return;
    }

    pausedAtRef.current = now;
    setPaused(true);
  }

  useEffect(() => {
    if (loaded) {
      deadlineRef.current = Date.now() + STORY_DURATION;
    }
  }, [loaded]);

  useEffect(() => {
    if (!loaded || paused) {
      return;
    }

    const deadline =
      deadlineRef.current ?? Date.now() + STORY_DURATION;
    deadlineRef.current = deadline;

    const timer = window.setTimeout(
      goNext,
      Math.max(0, deadline - Date.now()),
    );

    return () => window.clearTimeout(timer);
  }, [loaded, paused, goNext]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
        return;
      }

      if (event.key === "Tab" && cardRef.current) {
        const focusable = Array.from(
          cardRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled])',
          ),
        );

        if (focusable.length === 0) {
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, onClose]);

  function resetCard(animate: boolean) {
    const card = cardRef.current;

    if (!card) {
      return;
    }

    card.style.transition = animate ? "transform 220ms ease-out" : "none";
    card.style.transform = "";
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") {
      return;
    }

    if ((event.target as Element).closest("button, a")) {
      return;
    }

    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };
    draggingRef.current = false;

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Older mobile browsers may not support pointer capture.
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const start = dragStartRef.current;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;

    if (!draggingRef.current) {
      if (Math.abs(deltaX) < 8) {
        return;
      }

      if (Math.abs(deltaY) > Math.abs(deltaX) * 1.2) {
        return;
      }

      draggingRef.current = true;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const card = cardRef.current;

    if (!card) {
      return;
    }

    const clamped = Math.max(-MAX_DRAG, Math.min(MAX_DRAG, deltaX));

    card.style.transition = "none";
    card.style.transform = `perspective(1100px) translateX(${clamped * 0.22}px) rotateY(${clamped * 0.035}deg)`;
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = dragStartRef.current;
    const wasDragging = draggingRef.current;
    dragStartRef.current = null;
    draggingRef.current = false;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    const horizontal = Math.abs(deltaX) > Math.abs(deltaY) * 1.2;

    if (wasDragging && horizontal && Math.abs(deltaX) >= SWIPE_THRESHOLD) {
      if (deltaX < 0) {
        resetCard(false);
        goNext();
        return;
      }

      if (activeIndex > 0) {
        resetCard(false);
        goPrev();
        return;
      }
    }

    resetCard(true);
  }

  function handlePointerCancel() {
    dragStartRef.current = null;
    draggingRef.current = false;
    resetCard(true);
  }

  return (
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-ink/85 p-3 backdrop-blur-sm sm:p-6"
    >
      <Image
        key={`ambient-${story.id}`}
        src={story.image}
        alt=""
        aria-hidden="true"
        fill
        sizes="100vw"
        className="scale-110 object-cover opacity-30 blur-3xl saturate-150"
      />

      <div
        onClick={(event) => event.stopPropagation()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className={cn(
          "relative h-[min(88vh,780px)] w-full max-w-[430px] touch-pan-y select-none",
          direction === "next"
            ? "motion-safe:story-enter-next"
            : "motion-safe:story-enter-prev",
        )}
      >
        <div
          ref={cardRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Story by ${story.name}`}
          className="relative h-full w-full overflow-hidden rounded-2xl bg-black shadow-2xl"
        >
          <Image
            key={`backdrop-${story.id}`}
            src={story.image}
            alt=""
            aria-hidden="true"
            fill
            sizes="430px"
            className={cn(
              "scale-110 object-cover blur-2xl saturate-150 transition-opacity duration-700",
              loaded ? "opacity-70" : "opacity-30",
            )}
          />
          <Image
            key={story.id}
            ref={imageRef}
            src={story.image}
            alt={story.alt}
            fill
            sizes="(max-width: 640px) 100vw, 430px"
            loading="eager"
            fetchPriority="high"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            className={cn(
              "object-cover transition-opacity duration-500",
              loaded ? "opacity-100" : "opacity-0",
            )}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-black/80"
          />

          {!loaded ? (
            <div
              role="status"
              className="absolute inset-0 z-10 flex items-center justify-center"
            >
              <Loader2
                className="size-7 animate-spin text-white/80"
                aria-hidden="true"
              />
              <span className="sr-only">Loading story</span>
            </div>
          ) : null}

          <div className="absolute inset-x-0 top-0 z-20 px-3 pt-3">
            <div className="flex gap-1" aria-hidden="true">
              <span className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
                {loaded ? (
                  <span
                    key={story.id}
                    className="story-progress block h-full bg-white"
                    style={{
                      animationDuration: `${STORY_DURATION}ms`,
                      animationPlayState: paused ? "paused" : "running",
                    }}
                  />
                ) : null}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2.5">
              <Link
                href={`/u/${story.username}`}
                className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <span aria-hidden="true">
                  <Avatar name={story.name} size="sm" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white transition-colors group-hover:text-white/80">
                    {story.name}
                  </p>
                  <p className="truncate text-xs text-white/70">
                    @{story.username} ·{" "}
                    <RelativeTime
                      isoDate={story.createdAt}
                      className="text-white/70"
                    />
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={togglePaused}
                aria-label={paused ? "Play stories" : "Pause stories"}
                aria-pressed={paused}
                className="flex size-9 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                {paused ? (
                  <Play className="size-4" aria-hidden="true" />
                ) : (
                  <Pause className="size-4" aria-hidden="true" />
                )}
              </button>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close stories"
                className="flex size-9 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={goPrev}
            disabled={activeIndex === 0}
            aria-label="Previous story"
            className="absolute left-2 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label={
              activeIndex === stories.length - 1
                ? "Close stories"
                : "Next story"
            }
            className="absolute right-2 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            {activeIndex === stories.length - 1 ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <ChevronRight className="size-5" aria-hidden="true" />
            )}
          </button>

          <p className="absolute inset-x-0 bottom-0 z-20 px-4 pb-4 text-xs font-medium text-white/75">
            {nextStory ? `Next: ${nextStory.name}` : "Last story"}
          </p>

          {nextStory ? (
            <div className="sr-only" aria-hidden="true">
              <Image
                src={nextStory.image}
                alt=""
                width={430}
                height={430}
                sizes="430px"
                loading="eager"
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
