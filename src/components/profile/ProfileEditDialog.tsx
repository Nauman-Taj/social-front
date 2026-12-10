"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/auth/SessionProvider";
import { ApiError, apiFetch, isApiEnabled } from "@/lib/api";
import { unwrapUser, type SessionUser } from "@/lib/auth";
import type { User } from "@/types/user";

interface ProfileEditDialogProps {
  user: User;
  onClose: () => void;
}

const fieldClasses =
  "w-full rounded-xl border border-line bg-app px-3.5 py-3 text-sm font-normal leading-6 text-ink outline-none focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20";

/**
 * Dialog for editing the signed-in user's profile fields through the existing
 * `PATCH /api/me` endpoint. In mock mode the change stays session-local.
 */
export function ProfileEditDialog({ user, onClose }: ProfileEditDialogProps) {
  const router = useRouter();
  const { user: sessionUser, updateUser } = useSession();
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio ?? "");
  const [location, setLocation] = useState(user.location ?? "");
  const [status, setStatus] = useState(user.status ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName = name.trim();
    if (!nextName) {
      setError("Name cannot be empty.");
      return;
    }

    const nextBio = bio.trim();
    const nextLocation = location.trim();
    const nextStatus = status.trim();

    setPending(true);
    setError(null);

    try {
      if (isApiEnabled()) {
        const result = await apiFetch<{ user: unknown }>("/me", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nextName,
            bio: nextBio,
            location: nextLocation,
            status: nextStatus,
          }),
        });
        const updated = unwrapUser(result);
        if (updated) updateUser(updated);
      } else {
        const base: SessionUser = sessionUser ?? {
          ...user,
          email: undefined,
          avatarUrl: undefined,
        };
        updateUser({
          ...base,
          name: nextName,
          bio: nextBio || undefined,
          location: nextLocation || undefined,
          status: nextStatus || undefined,
        });
      }

      router.refresh();
      onClose();
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not save your profile. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={(event) => void handleSubmit(event)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        className="max-h-full w-full max-w-lg space-y-4 overflow-y-auto rounded-t-2xl border border-line bg-card p-5 shadow-xl sm:rounded-2xl"
      >
        <div>
          <h2
            id="edit-profile-title"
            className="text-lg font-semibold text-ink"
          >
            Edit profile
          </h2>
          <p className="mt-1 text-sm text-muted">
            Update your name, bio, location and status. Your username stays{" "}
            @{sessionUser?.username ?? user.username}.
          </p>
        </div>

        <label
          className="block space-y-1.5 text-sm font-medium text-ink"
          htmlFor="edit-profile-name"
        >
          Name
          <input
            id="edit-profile-name"
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={50}
            required
            className={fieldClasses}
          />
        </label>

        <label
          className="block space-y-1.5 text-sm font-medium text-ink"
          htmlFor="edit-profile-bio"
        >
          Bio <span className="font-normal text-muted">(optional)</span>
          <textarea
            id="edit-profile-bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            maxLength={160}
            rows={3}
            className={`${fieldClasses} resize-y`}
          />
        </label>

        <label
          className="block space-y-1.5 text-sm font-medium text-ink"
          htmlFor="edit-profile-location"
        >
          Location <span className="font-normal text-muted">(optional)</span>
          <input
            id="edit-profile-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            maxLength={80}
            className={`${fieldClasses} h-11 py-0`}
          />
        </label>

        <label
          className="block space-y-1.5 text-sm font-medium text-ink"
          htmlFor="edit-profile-status"
        >
          Status <span className="font-normal text-muted">(optional)</span>
          <input
            id="edit-profile-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            maxLength={80}
            className={`${fieldClasses} h-11 py-0`}
          />
        </label>

        {error ? (
          <p role="alert" className="text-sm text-like">
            {error}
          </p>
        ) : null}

        <div className="flex justify-end gap-2 border-t border-line pt-3">
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="rounded-lg px-4 py-2.5 text-sm font-semibold text-muted hover:bg-app disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending || !name.trim()}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {pending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
