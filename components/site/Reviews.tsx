import { Pause, Play, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { getProduct } from "@/lib/catalog";
import { REVIEWS, ratingOf, type Review } from "@/lib/reviews";
import { cn } from "@/lib/utils";

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span
      className={cn("inline-flex gap-0.5", className)}
      role="img"
      aria-label={`${String(rating).replace(".", ",")} de 5 estrellas`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn("size-[1em]", n <= Math.round(rating) ? "fill-current" : "opacity-25")}
        />
      ))}
    </span>
  );
}

/** Stars, average and number of reviews for one product, or for the whole shop without a slug. */
export function RatingLine({ slug, className }: { slug?: string; className?: string }) {
  const { average, count } = ratingOf(slug);
  if (count === 0) return null;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm", className)}>
      <Stars rating={average} className="text-lime-deep dark:text-lime" />
      <span className="font-mono">{average.toFixed(1).replace(".", ",")}</span>
      <span className="opacity-60">({count})</span>
    </span>
  );
}

export function ReviewCard({
  review,
  showProduct = false,
  className,
}: {
  review: Review;
  showProduct?: boolean;
  className?: string;
}) {
  const product = showProduct ? getProduct(review.slug) : undefined;
  return (
    <figure
      className={cn(
        "flex flex-col rounded-2xl border bg-card/80 p-5 backdrop-blur-sm transition-colors hover:border-lime",
        className,
      )}
    >
      <Stars rating={review.rating} className="text-lime-deep dark:text-lime" />
      <blockquote className="mt-3 flex-1 text-[0.95rem] leading-relaxed">
        “{review.text}”
      </blockquote>
      <figcaption className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-lime font-display text-lg font-black text-ink">
          {review.name[0]}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold">{review.name}</span>
          <span className="block truncate text-sm text-muted-foreground">
            {review.city}
            {product ? ` · ${product.name}` : ""}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

function Row({
  reviews,
  reverse,
  playing,
}: {
  reviews: Review[];
  reverse?: boolean;
  playing: boolean;
}) {
  // While playing, the list is rendered twice so the strip loops without a jump; the copy is hidden from screen readers.
  // Stopped, it is a single row the visitor scrolls sideways.
  const copies = playing ? [0, 1] : [0];
  return (
    <div className={playing ? "overflow-hidden" : "overflow-x-auto pb-2"}>
      <div
        className={cn("flex w-max gap-4 pr-4", playing ? "animate-marquee" : "")}
        style={reverse && playing ? { animationDirection: "reverse" } : undefined}
      >
        {copies.map((copy) =>
          reviews.map((r) => (
            <div key={`${copy}-${r.id}`} aria-hidden={copy === 1} className="w-80 shrink-0">
              <ReviewCard review={r} showProduct className="h-full" />
            </div>
          )),
        )}
      </div>
    </div>
  );
}

/** Two strips of reviews drifting in opposite directions, with a button that stops them. */
export function ReviewsMarquee() {
  const [playing, setPlaying] = useState(false);
  // Decided after mount: the server cannot read the visitor's motion setting.
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const half = Math.ceil(REVIEWS.length / 2);
  return (
    <div>
      <div className="space-y-4 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <Row reviews={REVIEWS.slice(0, half)} playing={playing} />
        <Row reviews={REVIEWS.slice(half)} reverse playing={playing} />
      </div>
      <div className="mx-auto mt-6 max-w-7xl px-4">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold hover:bg-accent hover:text-accent-foreground"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          {playing ? "Pausar reseñas" : "Reproducir reseñas"}
        </button>
      </div>
    </div>
  );
}
