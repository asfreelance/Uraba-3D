import { Link, createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, ShoppingBag, Truck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { QtyStepper } from "@/components/site/CartDrawer";
import { GuaranteeList } from "@/components/site/Guarantees";
import { ZoomImage } from "@/components/site/Interactions";
import { RatingLine, ReviewCard } from "@/components/site/Reviews";
import { Price } from "@/components/site/Price";
import { ProductCard } from "@/components/site/ProductCard";
import { CATEGORIES, FILAMENTS, PRODUCTS, getProduct } from "@/lib/catalog";
import { FREE_SHIPPING_FROM } from "@/lib/pricing";
import { reviewsFor } from "@/lib/reviews";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/productos/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.product;
    const title = p ? `${p.name} · Urabá 3D` : "Producto · Urabá 3D";
    const description = p ? `${p.short}. ${p.description}` : "Producto impreso en 3D.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(p ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="display text-6xl">No encontramos esa pieza</h1>
      <Link
        to="/productos"
        className="mt-6 inline-block rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground"
      >
        Ver el catálogo
      </Link>
    </div>
  ),
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="display text-6xl">Algo salió mal</h1>
      <Link to="/productos" className="mt-6 inline-block underline">
        Volver al catálogo
      </Link>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  const { add, setCartOpen } = useStore();
  const navigate = useNavigate();
  const [color, setColor] = useState<string>(FILAMENTS[0].id);
  const [qty, setQty] = useState(1);
  const category = CATEGORIES.find((c) => c.id === product.category);
  const reviews = reviewsFor(product.slug);
  const related = PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Link
        to="/productos"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Volver al catálogo
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="relative animate-rise overflow-hidden rounded-3xl border bg-secondary">
          <ZoomImage
            src={product.image}
            alt={product.short}
            className="aspect-square w-full object-cover"
          />
          {product.badge ? (
            <span className="label-mono absolute left-4 top-4 rounded-full bg-lime px-3 py-1.5 text-ink">
              {product.badge}
            </span>
          ) : null}
        </div>

        <div className="animate-rise [animation-delay:120ms]">
          <p className="label-mono text-muted-foreground">{category?.name}</p>
          <h1 className="display mt-3 text-6xl sm:text-7xl">{product.name}</h1>
          <a href="#resenas" className="mt-3 inline-block">
            <RatingLine slug={product.slug} />
          </a>
          <Price cop={product.priceCop} className="mt-5 block font-mono text-3xl font-semibold" />
          <p className="mt-5 text-lg text-muted-foreground">{product.description}</p>

          <fieldset className="mt-8">
            <legend className="label-mono text-muted-foreground">
              Color del filamento:{" "}
              <span className="text-foreground">{FILAMENTS.find((f) => f.id === color)?.name}</span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {FILAMENTS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-label={`Color ${f.name}`}
                  aria-pressed={color === f.id}
                  onClick={() => setColor(f.id)}
                  className={cn(
                    "grid size-11 cursor-pointer place-items-center rounded-full border-2 transition-transform hover:scale-110",
                    color === f.id ? "border-foreground" : "border-transparent",
                  )}
                >
                  <span
                    className="grid size-8 place-items-center rounded-full border"
                    style={{ background: f.swatch }}
                  >
                    {color === f.id ? (
                      <Check className="size-4 mix-blend-difference text-bone" />
                    ) : null}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <QtyStepper
              qty={qty}
              onChange={(n) => setQty(Math.max(1, Math.min(50, n)))}
              label={product.name}
            />
            <button
              type="button"
              onClick={() => {
                add(product.slug, color, qty);
                toast.success(`${product.name} agregado al carrito`);
                setCartOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95"
            >
              <ShoppingBag className="size-4" /> Agregar al carrito
            </button>
            <button
              type="button"
              onClick={() => {
                add(product.slug, color, qty);
                void navigate({ to: "/carrito" });
              }}
              className="cursor-pointer rounded-full border-2 border-foreground px-7 py-3.5 font-semibold transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Comprar ahora
            </button>
          </div>

          <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
            <Truck className="size-4" /> Envío a toda Colombia · gratis desde{" "}
            <Price cop={FREE_SHIPPING_FROM} />
          </p>

          <dl className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-xl border bg-border">
            {product.specs.map((s) => (
              <div key={s.label} className="bg-card p-4">
                <dt className="label-mono text-muted-foreground">{s.label}</dt>
                <dd className="mt-1 font-mono text-sm font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>

          <GuaranteeList className="mt-6" />

          <p className="mt-6 text-sm text-muted-foreground">
            ¿Lo quieres en otro tamaño o con cambios?{" "}
            <Link
              to="/cotizar"
              search={{ producto: product.slug }}
              className="font-semibold text-foreground underline underline-offset-4"
            >
              Cotiza este producto a tu medida
            </Link>
          </p>
        </div>
      </div>

      {reviews.length > 0 ? (
        <section id="resenas" className="mt-20 scroll-mt-28">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
            <h2 className="display text-5xl">Reseñas</h2>
            <RatingLine slug={product.slug} className="text-base" />
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-20">
        <h2 className="display text-5xl">También te puede gustar</h2>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
