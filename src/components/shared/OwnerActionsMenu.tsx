"use client";

import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface OwnerActionsMenuProps {
  label: string;
  onEdit: () => void;
  onDelete: () => void;
}

export function OwnerActionsMenu({ label, onEdit, onDelete }: OwnerActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={`More options for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-app hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <MoreHorizontal className="size-5" aria-hidden="true" />
      </button>
      {open ? (
        <div role="menu" aria-label={`${label} options`} className="absolute right-0 top-11 z-30 w-44 overflow-hidden rounded-xl border border-line bg-card p-1.5 shadow-lg">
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
