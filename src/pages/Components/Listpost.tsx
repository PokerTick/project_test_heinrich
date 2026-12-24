import { useEffect, useState } from "react";
import { getIdeas, type APIs, type SortOrder } from "../../api/API";
import Lazyload from "./Lazyload";

const PAGE_SIZES = [10, 20, 50] as const;

function getInitialParams() {
  const params = new URLSearchParams(window.location.search);

  const rawPage = Number(params.get("page"));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const rawSize = Number(params.get("size"));
  const size = PAGE_SIZES.includes(rawSize as (typeof PAGE_SIZES)[number])
    ? rawSize
    : 10;

  const rawSort = params.get("sort");
  const sort: SortOrder =
    rawSort === "published_at" || rawSort === "-published_at"
      ? rawSort
      : "-published_at";

  return { page, size, sort };
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date
    .toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    .toUpperCase();
}

function getVisiblePages(current: number, total: number): number[] {
  const maxVisible = 5;
  if (total <= maxVisible) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  let start = Math.max(1, current - Math.floor(maxVisible / 2));
  let end = start + maxVisible - 1;

  if (end > total) {
    end = total;
    start = Math.max(1, end - maxVisible + 1);
  }

  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

function Listpost() {
  const initial = getInitialParams();
  const [page, setPage] = useState<number>(initial.page);
  const [size, setSize] = useState<number>(initial.size);
  const [sort, setSort] = useState<SortOrder>(initial.sort);

  const [ideas, setIdeas] = useState<APIs[]>([]);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    from: 0,
    to: 0,
    total: 0,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", String(page));
    params.set("size", String(size));
    params.set("sort", sort);
    window.history.replaceState(null, "", `?${params.toString()}`);
  }, [page, size, sort]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getIdeas({ page, size, sort })
      .then((res) => {
        if (cancelled) return;
        setIdeas(res.data);
        setMeta({
          current_page: res.meta.current_page,
          last_page: res.meta.last_page,
          from: res.meta.from ?? 0,
          to: res.meta.to ?? 0,
          total: res.meta.total ?? 0,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load posts");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, size, sort]);

  const handleSizeChange = (newSize: number) => {
    setSize(newSize);
    setPage(1);
  };

  const handleSortChange = (newSort: SortOrder) => {
    setSort(newSort);
    setPage(1);
  };

  const visiblePages = getVisiblePages(meta.current_page, meta.last_page);

  return (
    <section className="max-w-7xl mx-auto px-6 md:px-12 py-12">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 text-sm text-neutral-700">
        <p className="font-bold">
          {meta.total > 0
            ? `Showing ${meta.from} - ${meta.to} of ${meta.total}`
            : loading
              ? "Loading posts..."
              : "Showing 0 posts"}
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2">
            <span className="font-bold">Show per page:</span>
            <select
              value={size}
              onChange={(e) => handleSizeChange(Number(e.target.value))}
              className="border border-neutral-300 rounded-full px-4 py-1.5 bg-white cursor-pointer focus:outline-none focus:border-orange-500"
            >
              {PAGE_SIZES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2">
            <span className="font-bold">Sort by:</span>
            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value as SortOrder)}
              className="border border-neutral-300 rounded-full px-4 py-1.5 bg-white cursor-pointer focus:outline-none focus:border-orange-500"
            >
              <option value="-published_at">Newest</option>
              <option value="published_at">Oldest</option>
            </select>
          </label>
        </div>
      </div>

      {error && (
        <div className="p-4 mb-6 rounded-lg bg-red-50 text-red-600 text-center">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-wrap justify-center gap-6">
          {Array.from({ length: size > 8 ? 8 : size }).map((_, idx) => (
            <div
              key={idx}
              className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] rounded-lg overflow-hidden shadow-md bg-white animate-pulse"
            >
              <div className="aspect-4/3 w-full bg-neutral-200" />
              <div className="p-4 space-y-2">
                <div className="h-3 w-1/3 bg-neutral-200 rounded" />
                <div className="h-4 w-full bg-neutral-200 rounded" />
                <div className="h-4 w-5/6 bg-neutral-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-6">
          {ideas.map((item) => {
            const thumbnail =
              item.medium_image?.[0]?.url || item.small_image?.[0]?.url || "";

            return (
              <article
                key={item.id}
                className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] rounded-lg overflow-hidden shadow-md bg-white flex flex-col hover:shadow-lg transition-shadow"
              >

                <div className="aspect-4/3 w-full">
                  <Lazyload src={thumbnail} alt={item.title} />
                </div>

                <div className="p-4 flex flex-col gap-1">
                  <time className="text-xs font-medium text-neutral-400 tracking-wide">
                    {formatDate(item.published_at)}
                  </time>
                  <h3
                    title={item.title}
                    className="text-base font-semibold text-neutral-900 leading-snug line-clamp-3"
                  >
                    {item.title}
                  </h3>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {meta.last_page > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-12 flex items-center justify-center gap-1 text-sm"
        >
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage(1)}
            aria-label="First page"
            className="px-2.5 py-1.5 rounded hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            &laquo;
          </button>

          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
            className="px-2.5 py-1.5 rounded hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            &lsaquo;
          </button>

          {visiblePages.map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => setPage(pageNum)}
              className={`min-w-8 px-2.5 py-1.5 rounded font-medium cursor-pointer transition-colors ${
                pageNum === page
                  ? "bg-orange-500 text-white"
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={page === meta.last_page}
            onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
            aria-label="Next page"
            className="px-2.5 py-1.5 rounded hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            &rsaquo;
          </button>

          <button
            type="button"
            disabled={page === meta.last_page}
            onClick={() => setPage(meta.last_page)}
            aria-label="Last page"
            className="px-2.5 py-1.5 rounded hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            &raquo;
          </button>
        </nav>
      )}
    </section>
  );
}

export default Listpost;
