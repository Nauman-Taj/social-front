import Image from "next/image";

interface ScrollifyMarkProps {
  className?: string;
}

/**
 * The Scrollify brand mark, cut from the approved `Scrollify.jpg` artwork.
 * The transparent PNG keeps the supplied letterforms intact on any surface.
 */
export function ScrollifyMark({ className }: ScrollifyMarkProps) {
  return (
    <Image
      src="/logos/scrollify-mark.png"
      alt=""
      width={523}
      height={615}
      sizes="32px"
      className={className}
    />
  );
}
