import { Link, createFileRoute } from "@tanstack/react-router";
import { ProductCard } from "@/components/site/ProductCard";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/productos/")({
  validateSearch: (search: Record<string, unknown>): { cat?: string } =>
    typeof search["cat"] === "string" ? { cat: search["cat"] } : {},
  head: () => ({
    meta: [
      { title: "Productos impresos en 3D · Urabá 3D" },
      {
        name: "description",
        content:
          "Macetas, soportes, llaveros, lámparas y figuras impresas en 3D. Elige color y recibe en toda Colombia.",
      },
      { property: "og:title", content: "Productos impresos en 3D · Urabá 3D" },
      {
        property: "og:description",
        content: "Catálogo de piezas impresas en 3D con envío nacional.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Catalog,
});

function Catalog() {
  const { cat } = Route.useSearch();
  const active = CATEGORIES.find((c) => c.id === cat);
  const list = active ? PRODUCTS.filter((p) => p.category === active.id) : PRODUCTS;
  const chip = "rounded-full border px-4 py-2 text-sm font-medium transition-colors";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <p className="label-mono animate-rise text-muted-foreground">
        Catálogo · {list.length} piezas
      </p>
      <h1 className="display mt-3 animate-rise text-6xl sm:text-8xl">
        {active ? active.name : "Productos"}
      </h1>
      <p className="mt-4 max-w-xl animate-rise text-muted-foreground">
        {active
          ? active.blurb
          : "Piezas listas para imprimir en el color que elijas. ¿No ves lo que buscas?"}{" "}
        <Link to="/cotizar" className="font-semibold text-foreground underline underline-offset-4">
          Cotiza una pieza a medida
        </Link>
        .
      </p>

      <nav aria-label="Categorías" className="mt-8 flex flex-wrap gap-2">
        <Link
          to="/productos"
          className={cn(chip, !active ? "bg-foreground text-background" : "hover:bg-secondary")}
        >
          Todos
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            to="/productos"
            search={{ cat: c.id }}
            className={cn(
              chip,
              active?.id === c.id ? "bg-foreground text-background" : "hover:bg-secondary",
            )}
          >
            {c.name}
          </Link>
        ))}
      </nav>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((p, i) => (
          <div key={p.slug} className="animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
            <ProductCard product={p} eager={i < 4} />
          </div>
        ))}
      </div>
    </div>
  );
}
