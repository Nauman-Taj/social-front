import { Compass } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";

export default function NotFound() {
  return (
    <div>
      <h1 className="sr-only">Page not found</h1>
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you were looking for has moved or never existed. Head back to the feed or explore something new."
      >
        <Link href="/" className={buttonStyles({ size: "sm" })}>
          Back home
        </Link>
        <Link
          href="/explore"
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          Explore
        </Link>
      </EmptyState>
    </div>
  );
}
