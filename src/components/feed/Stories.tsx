"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { StoryViewer } from "@/components/feed/StoryViewer";
import { cn } from "@/lib/utils";
import type { Story, StoryDirection } from "@/types/story";

interface StoriesProps {
  stories: Story[];
}

export function Stories({ stories }: StoriesProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<StoryDirection>("next");
  const [viewed, setViewed] = useState<Record<string, boolean>>({});
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (stories.length === 0) {
    return null;
  }

  function openStory(index: number) {
    setDirection(activeIndex !== null && index < activeIndex ? "prev" : "next");
    setActiveIndex(index);
    setViewed((current) => ({ ...current, [stories[index].id]: true }));
  }

  function closeStory() {
    const lastIndex = activeIndex;
    setActiveIndex(null);

    if (lastIndex !== null) {
      window.requestAnimationFrame(() => {
        triggerRefs.current[lastIndex]?.focus();
      });
    }
  }

  return (
    <section
      aria-label="Stories"
      className="rounded-card border border-line bg-card px-3 py-4 shadow-card"
    >
      <ul className="no-scrollbar flex gap-4 overflow-x-auto px-1">
        {stories.map((story, index) => (
          <li key={story.id} className="flex w-[72px] shrink-0">
            <button
              ref={(element) => {
                triggerRefs.current[index] = element;
              }}
              type="button"
              onClick={() => openStory(index)}
              aria-label={`View ${story.name}'s story`}
              className="group flex w-full flex-col items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
            >
              <span
                className={cn(
                  "rounded-full border-2 p-0.5 transition-colors",
                  viewed[story.id]
                    ? "border-line"
                    : "border-primary group-hover:border-primary-hover",
                )}
              >
                <Image
                  src={story.image}
                  alt={story.alt}
                  width={128}
                  height={128}
                  sizes="64px"
                  loading="eager"
                  className="size-16 rounded-full object-cover"
                />
              </span>
              <span className="max-w-full truncate text-xs font-medium text-ink transition-colors group-hover:text-primary-hover">
                {story.name.split(" ")[0]}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {activeIndex !== null
        ? createPortal(
            <StoryViewer
              key={stories[activeIndex].id}
              stories={stories}
              activeIndex={activeIndex}
              direction={direction}
              onSelect={openStory}
              onClose={closeStory}
            />,
            document.body,
          )
        : null}
    </section>
  );
}
