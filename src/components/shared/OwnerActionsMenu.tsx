"use client";

import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

interface OwnerActionsMenuProps {
  label: string;
  onEdit: () => void;
  onDelete: () => void;
}

type MenuPosition = { top: number; left: number };

const MENU_WIDTH = 176; // w-44
const VIEWPORT_MARGIN = 8;

export function OwnerActionsMenu({ label, onEdit, onDelete }: OwnerActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open) return;

    function updatePosition() {
      const button = buttonRef.current;
      const menu = menuRef.current;
      if (!button) return;

      const rect = button.getBoundingClientRect();
      const menuHeight = menu?.offsetHeight ?? 96;
      const maxLeft = window.innerWidth - MENU_WIDTH - VIEWPORT_MARGIN;
      const left = Math.min(Math.max(VIEWPORT_MARGIN, rect.right - MENU_WIDTH), Math.max(VIEWPORT_MARGIN, maxLeft));
      const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_MARGIN;
      const top =
        spaceBelow >= menuHeight || rect.top < menuHeight
          ? rect.bottom + 6
          : rect.top - menuHeight - 6;

      setPosition({ top: Math.max(VIEWPORT_MARGIN, top), left });
    }

    const frame = window.requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function closeOnOutside(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function choose(action: () => void) {
    setOpen(false);
    action();
  }

  function toggleMenu() {
    setOpen((value) => {
      const next = !value;
      if (next) setPosition(null);
      return next;
    });
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`More options for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggleMenu}
        className="flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-app hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <MoreVertical className="size-5" aria-hidden="true" />
      </button>
      {open ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`${label} options`}
          style={{
            position: "fixed",
            top: position?.top ?? 0,
            left: position?.left ?? 0,
            width: MENU_WIDTH,
            visibility: position ? "visible" : "hidden",
          }}
          className="z-50 overflow-hidden rounded-xl border border-line bg-card p-1.5 shadow-lg"
        >
          <button type="button" role="menuitem" onClick={() => choose(onEdit)} className="flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm font-medium text-ink transition-colors hover:bg-app focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40">
            <Pencil className="size-4 text-muted" aria-hidden="true" /> Edit
          </button>
          <button type="button" role="menuitem" onClick={() => choose(onDelete)} className="flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm font-medium text-like transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-like/30">
            <Trash2 className="size-4" aria-hidden="true" /> Delete
          </button>
        </div>
      ) : null}
    </div>
  );
}
