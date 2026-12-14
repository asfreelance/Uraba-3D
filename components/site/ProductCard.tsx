import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { CATEGORIES, FILAMENTS, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Tilt } from "./Interactions";
import { Price } from "./Price";
import { RatingLine } from "./Reviews";

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const { add, setCartOpen } = useStore();
  const category = CATEGORIES.find((c) => c.id === product.category)?.name ?? "";

  return (
    <Tilt className="h-full">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
        <Link
          to="/productos/$slug"
          params={{ slug: product.slug }}
          className="relative block aspect-square overflow-hidden bg-secondary"
          aria-label={`Ver ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.short}
            width={900}
            height={900}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          />
          {product.badge ? (
            <span className="label-mono absolute left-3 top-3 rounded-full bg-lime px-2.5 py-1 text-ink">
              {product.badge}
            </span>
          ) : null}
        </Link>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="min-w-0">
            <p className="label-mono text-muted-foreground">{category}</p>
            <h3 className="mt-1 truncate font-display text-2xl font-extrabold uppercase leading-none">
              <Link
                to="/productos/$slug"
                params={{ slug: product.slug }}
                className="hover:underline"
              >
                {product.name}
              </Link>
            </h3>
            <p className="mt-1.5 line-clamp-1 text-sm text-muted-foreground">{product.short}</p>
            <RatingLine slug={product.slug} className="mt-2" />
          </div>
          <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <Price cop={product.priceCop} className="font-mono text-lg font-semibold" />
            <button
              type="button"
              onClick={() => {
                add(product.slug, FILAMENTS[0].id);
                toast.success(`${product.name} agregado al carrito`);
                setCartOpen(true);
              }}
              aria-label={`Agregar ${product.name} al carrito`}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
            >
              <Plus className="size-4" /> Agregar
            </button>
          </div>
        </div>
      </article>
    </Tilt>
  );
}
