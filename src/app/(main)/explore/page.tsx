import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search, SearchX } from "lucide-react";
import { Feed } from "@/components/feed/Feed";
import { PeopleResults } from "@/components/profile/PeopleResults";
import { buttonStyles } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { SearchForm } from "@/components/shared/SearchForm";
import { Skeleton } from "@/components/shared/Skeleton";
import { posts } from "@/data/posts";
import { trendingTopics } from "@/data/topics";
import { allUsers } from "@/lib/users";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Explore",
};

interface ExploreSearchParams {
  q?: string | string[];
}

interface ExplorePageProps {
  searchParams: Promise<ExploreSearchParams>;
}

function normalizeQuery(rawQuery: string | string[] | undefined): string {
  const value = Array.isArray(rawQuery) ? rawQuery[0] : rawQuery;
  return (value ?? "").trim().replace(/^#/, "");
}

export default function ExplorePage({ searchParams }: ExplorePageProps) {
  return (
    <div className="space-y-6">
      <header className="hidden md:block">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Explore
        </h1>
        <p className="mt-1 text-sm text-muted">
          Find people, posts and topics worth a closer look.
        </p>
      </header>

      <Suspense fallback={<ExploreFallback />}>
        <ExploreResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ExploreResults({ searchParams }: ExplorePageProps) {
  const params = await searchParams;
  const query = normalizeQuery(params.q);
  const normalizedQuery = query.toLowerCase();

  const matches = normalizedQuery
    ? posts.filter((post) =>
        [
          post.caption,
          post.location ?? "",
          post.author.name,
          post.author.username,
          post.image?.alt ?? "",
          post.video?.alt ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : [];

  const peopleMatches = normalizedQuery
    ? allUsers.filter((user) =>
        [user.name, user.username, user.bio ?? "", user.location ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : [];

  const hasResults = matches.length > 0 || peopleMatches.length > 0;

  return (
    <>
      <SearchForm
        id="explore-search"
        defaultValue={query}
        placeholder="Search people, posts, topics"
        className="hidden md:block"
      />

      <section aria-label="Trending topics">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
          Trending topics
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {trendingTopics.map((topic) => {
            const active = topic.toLowerCase() === normalizedQuery;

            return (
              <li key={topic}>
                <Link
                  href={`/explore?q=${encodeURIComponent(topic)}`}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors",
                    active
                      ? "border-primary bg-primary text-white"
                      : "border-line bg-card text-ink hover:border-primary/30 hover:bg-soft-teal hover:text-primary-hover",
                  )}
                >
                  #{topic}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Search results">
        {normalizedQuery ? (
          hasResults ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-muted">
                  Results for{" "}
                  <span className="font-semibold text-ink">
                    &ldquo;{query}&rdquo;
                  </span>
                </p>
                <Link
                  href="/explore"
                  className="text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:underline"
                >
                  Clear search
                </Link>
              </div>

              {peopleMatches.length > 0 ? (
                <section aria-labelledby="people-results-heading">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2
                      id="people-results-heading"
                      className="text-xs font-semibold uppercase tracking-wide text-muted"
                    >
                      People
                    </h2>
                    <span className="text-xs text-muted">
                      {peopleMatches.length}{" "}
                      {peopleMatches.length === 1 ? "person" : "people"}
                    </span>
                  </div>
                  <PeopleResults users={peopleMatches} />
                </section>
              ) : null}

              {matches.length > 0 ? (
                <section
                  aria-labelledby="post-results-heading"
                  className="space-y-3"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h2
                      id="post-results-heading"
                      className="text-xs font-semibold uppercase tracking-wide text-muted"
                    >
                      Posts
                    </h2>
                    <span className="text-xs text-muted">
                      {matches.length}{" "}
                      {matches.length === 1 ? "post" : "posts"}
                    </span>
                  </div>
                  <Feed posts={matches} />
                </section>
              ) : null}
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title={`No results for “${query}”`}
              description="Try a different name, keyword or topic. New posts will appear here as the community grows."
            >
              <Link
                href="/explore"
                className={buttonStyles({ variant: "secondary", size: "sm" })}
              >
                Clear search
              </Link>
            </EmptyState>
          )
        ) : (
          <EmptyState
            icon={Search}
            title="Search Scrollify"
            description="Try a place, creator or hashtag — for example Hunza, Karachi or Chai."
          />
        )}
      </section>
    </>
  );
}

function ExploreFallback() {
  return (
    <div aria-busy="true" aria-label="Loading explore">
      <Skeleton className="hidden h-10 w-full rounded-full md:block" />
      <div className="mt-6 flex flex-wrap gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      <Skeleton className="mt-6 h-64 w-full rounded-card" />
    </div>
  );
}
