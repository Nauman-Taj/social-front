"use client";

import { Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MediaCredit } from "@/components/shared/MediaCredit";
import { cn } from "@/lib/utils";
import type { PostVideo } from "@/types/post";

interface VideoPlayerProps {
  video: PostVideo;
  authorName: string;
  eager?: boolean;
}

/**
 * Muted, looping clip that plays while it is on screen and pauses when it
 * leaves the viewport. All controls map to real playback state.
 */
export function VideoPlayer({ video, authorName, eager = false }: VideoPlayerProps) {
  const elementRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const element = elementRef.current;

    if (!element || !("IntersectionObserver" in window)) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let visible = false;

    function attemptPlay() {
      const element = elementRef.current;

      if (!visible || !element) {
        return;
      }

      void element.play().catch(() => {
        // Autoplay may be blocked; the play control stays available.
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible = entry.isIntersecting;

          if (visible) {
            attemptPlay();
          } else {
            element.pause();
          }
        }
      },
      { threshold: 0.4 },
    );

    observer.observe(element);
    element.addEventListener("canplay", attemptPlay);

    return () => {
      observer.disconnect();
      element.removeEventListener("canplay", attemptPlay);
    };
  }, []);

  async function togglePlayback() {
    const element = elementRef.current;

    if (!element) {
      return;
    }

    if (element.paused) {
      try {
        await element.play();
      } catch {
        // Keep the paused state when the browser refuses playback.
      }
    } else {
      element.pause();
    }
  }

  function toggleMuted() {
    const element = elementRef.current;

    if (!element) {
      return;
    }

    const nextMuted = !element.muted;
    element.muted = nextMuted;
    setMuted(nextMuted);
  }

  return (
    <div className="group relative bg-ink">
      <video
        ref={elementRef}
        src={video.src}
        poster={video.poster}
        width={video.width}
        height={video.height}
        muted={muted}
        loop
        playsInline
        preload={eager ? "auto" : "metadata"}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => {
          const element = event.currentTarget;
          setProgress(element.duration ? element.currentTime / element.duration : 0);
        }}
        className="aspect-video w-full object-cover"
      />

      <button
        type="button"
        onClick={togglePlayback}
        aria-label={
          playing ? `Pause video by ${authorName}` : `Play video by ${authorName}`
        }
        aria-pressed={playing}
        className="absolute inset-0 z-10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-14 items-center justify-center rounded-full bg-ink/50 text-white backdrop-blur-sm transition-opacity",
            playing ? "opacity-0 group-hover:opacity-100" : "opacity-100",
          )}
        >
          <Play className="ml-0.5 size-6 fill-current" strokeWidth={0} />
        </span>
      </button>

      <MediaCredit
        credit={video.credit}
        creditUrl={video.creditUrl}
        className="absolute right-2 top-2 z-20"
      />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-20 h-1 bg-white/25"
      >
        <div
          className="h-full bg-white/90"
          style={{ width: `${Math.min(progress * 100, 100)}%` }}
        />
      </div>

      <button
        type="button"
        onClick={toggleMuted}
        aria-label={muted ? `Unmute video by ${authorName}` : `Mute video by ${authorName}`}
        className="absolute bottom-4 right-2 z-20 flex size-9 items-center justify-center rounded-full bg-ink/55 text-white backdrop-blur-sm transition-colors hover:bg-ink/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        {muted ? (
          <VolumeX className="size-4" aria-hidden="true" />
        ) : (
          <Volume2 className="size-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
