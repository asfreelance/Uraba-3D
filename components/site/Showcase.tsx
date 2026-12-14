import { Link } from "@tanstack/react-router";
import { ArrowRight, Gift, GraduationCap, Lightbulb, Store, Wrench } from "lucide-react";
import { useState } from "react";
import { FILAMENTS, MATERIALS, getProduct, type MaterialId } from "@/lib/catalog";
import { GALLERY } from "@/lib/gallery";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="grid grid-cols-5 gap-1" role="img" aria-label={`${label}: ${value} de 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={cn(
              "h-2 rounded-full transition-colors duration-300",
              n <= value ? "bg-lime" : "bg-foreground/15",
            )}
          />
        ))}
      </span>
    </div>
  );
}

/** Pick a material to see what it is good for, plus the filament colors. */
export function MaterialsExplorer() {
  const [active, setActive] = useState<MaterialId>("pla");
  const m = MATERIALS.find((x) => x.id === active) ?? MATERIALS[0];
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div className="grid content-start gap-2">
        {MATERIALS.map((x, i) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === active}
            onClick={() => setActive(x.id)}
            className={cn(
              "group grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border bg-card/70 px-5 py-4 text-left backdrop-blur-sm transition-all duration-200 hover:border-lime",
              x.id === active && "border-lime bg-lime text-ink",
            )}
          >
            <span
              className={cn(
                "font-mono text-sm",
                x.id === active ? "text-ink/60" : "text-muted-foreground",
              )}
            >
              0{i + 1}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-3xl font-black uppercase leading-none">
                {x.name}
              </span>
              <span
                className={cn(
                  "mt-1 block truncate text-sm",
                  x.id === active ? "text-ink/70" : "text-muted-foreground",
                )}
              >
                {x.tagline}
              </span>
            </span>
            <ArrowRight
              className={cn(
                "size-5 shrink-0 transition-transform",
                x.id === active
                  ? "translate-x-0"
                  : "-translate-x-1 opacity-40 group-hover:translate-x-0 group-hover:opacity-100",
              )}
            />
          </button>
        ))}
      </div>

      <div className="rounded-3xl border bg-card/80 p-6 backdrop-blur-sm sm:p-8" aria-live="polite">
        <div key={m.id} className="animate-rise">
          <p className="label-mono text-lime-deep dark:text-lime">{m.tagline}</p>
          <h3 className="display mt-3 text-6xl" data-testid="material-activo">
            {m.name}
          </h3>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">{m.text}</p>
          <div className="mt-7 grid max-w-md gap-3">
            <Meter label="Resistencia" value={m.strength} />
            <Meter label="Flexibilidad" value={m.flex} />
            <Meter label="Detalle" value={m.detail} />
          </div>
          <ul className="mt-7 flex flex-wrap gap-2">
            {m.uses.map((u) => (
              <li key={u} className="rounded-full border px-3.5 py-1.5 text-sm">
                {u}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-8 border-t pt-6">
          <p className="label-mono text-muted-foreground">Colores disponibles</p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
            {FILAMENTS.map((f) => (
              <li key={f.id} className="group inline-flex items-center gap-2.5 text-sm">
                <span
                  className="size-8 rounded-full border-2 border-foreground/20 transition-transform duration-200 group-hover:scale-125"
                  style={{ background: f.swatch }}
                  aria-hidden
                />
                {f.name}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            ¿Buscas otro color? Escríbenos y lo conseguimos para tu pedido.
          </p>
        </div>
      </div>
    </div>
  );
}

const AUDIENCES = [
  {
    icon: Store,
    title: "Negocios y marcas",
    text: "Llaveros con tu logo, exhibidores, letreros y detalles para tus clientes.",
    examples: ["Llaveros con logo", "Exhibidores", "Letreros"],
    cta: "Cotizar para mi negocio",
    to: "/cotizar",
  },
  {
    icon: Gift,
    title: "Regalos únicos",
    text: "Piezas con nombre, foto o fecha que no se consiguen en ninguna tienda.",
    examples: ["Lámparas con foto", "Figuras", "Nombres en 3D"],
    cta: "Ver personalizados",
    to: "/productos",
  },
  {
    icon: Wrench,
    title: "Repuestos y arreglos",
    text: "Esa perilla, tapa o engranaje que ya no venden. La medimos y la hacemos.",
    examples: ["Perillas", "Tapas", "Soportes"],
    cta: "Pedir un repuesto",
    to: "/cotizar",
  },
  {
    icon: GraduationCap,
    title: "Estudiantes y maquetas",
    text: "Prototipos, maquetas y proyectos de colegio o universidad listos para entregar.",
    examples: ["Maquetas", "Prototipos", "Proyectos"],
    cta: "Cotizar mi proyecto",
    to: "/cotizar",
  },
] as const;

export function AudienceGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {AUDIENCES.map((a, i) => (
        <Reveal key={a.title} delay={i * 0.08} className="h-full">
          <li className="h-full">
            <Link
              to={a.to}
              {...(a.to === "/productos" ? { search: { cat: "personalizados" } } : {})}
              className="group flex h-full flex-col rounded-2xl border border-ink/15 bg-ink/[0.03] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:bg-ink hover:text-bone hover:shadow-lift"
            >
              <span className="grid size-12 place-items-center rounded-xl bg-ink text-lime transition-colors duration-300 group-hover:bg-lime group-hover:text-ink">
                <a.icon className="size-6" />
              </span>
              <h3 className="mt-6 font-display text-3xl font-black uppercase leading-none">
                {a.title}
              </h3>
              <p className="mt-3 text-sm text-ink/70 transition-colors group-hover:text-bone/75">
                {a.text}
              </p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {a.examples.map((e) => (
                  <li key={e} className="rounded-full border border-current/25 px-2.5 py-1 text-xs">
                    {e}
                  </li>
                ))}
              </ul>
              <span className="mt-auto inline-flex items-center gap-2 pt-6 font-semibold">
                {a.cta}{" "}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1.5" />
              </span>
            </Link>
          </li>
        </Reveal>
      ))}
    </ul>
  );
}

/** Mosaic of finished pieces; each tile flips between the customer's idea and the result. */
export function WorkGallery() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ul className="grid auto-rows-[minmax(0,1fr)] grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {GALLERY.map((g, i) => {
        const product = getProduct(g.slug);
        if (!product) return null;
        const shown = open === g.slug;
        return (
          <Reveal key={g.slug} delay={i * 0.06} className={cn(g.big && "col-span-2 row-span-2")}>
            <li className="h-full">
              <button
                type="button"
                aria-pressed={shown}
                aria-label={`${g.title}: ${shown ? "ver la pieza" : "ver la idea"}`}
                onClick={() => setOpen(shown ? null : g.slug)}
                className="group relative block aspect-square size-full cursor-pointer overflow-hidden rounded-2xl border bg-secondary text-left"
              >
                <img
                  src={product.image}
                  alt={product.short}
                  width={900}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className={cn(
                    "size-full object-cover transition-all duration-700 ease-out group-hover:scale-105",
                    shown && "scale-110 blur-sm",
                  )}
                />
                <span className="absolute inset-x-0 bottom-0 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 bg-linear-to-t from-ink/90 to-transparent p-4 pt-12 text-bone">
                  <span className="min-w-0">
                    <span className="label-mono block text-lime">Pieza</span>
                    <span
                      className={cn(
                        "block truncate font-display font-black uppercase leading-none",
                        g.big ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl",
                      )}
                    >
                      {g.title}
                    </span>
                  </span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime text-ink transition-transform duration-300 group-hover:rotate-12">
                    <Lightbulb className="size-4" />
                  </span>
                </span>
                {shown ? (
                  <span className="absolute inset-0 flex animate-pop flex-col justify-center gap-3 bg-ink/85 p-5 text-bone">
                    <span className="label-mono text-lime">La idea</span>
                    <span
                      className={cn(
                        "font-medium",
                        g.big ? "text-lg sm:text-2xl" : "text-sm sm:text-base",
                      )}
                    >
                      {g.idea}
                    </span>
                    <span className="label-mono mt-1 text-lime">El resultado</span>
                    <span
                      className={cn(
                        "text-bone/80",
                        g.big ? "text-base sm:text-lg" : "text-xs sm:text-sm",
                      )}
                    >
                      {g.result}
                    </span>
                  </span>
                ) : null}
              </button>
            </li>
          </Reveal>
        );
      })}
      <li className="col-span-2 md:col-span-2">
        <Link
          to="/cotizar"
          className="group flex h-full min-h-40 flex-col justify-between rounded-2xl bg-lime p-6 text-ink transition-transform duration-300 hover:-translate-y-1"
        >
          <span className="label-mono">La siguiente puede ser la tuya</span>
          <span className="display inline-flex items-center gap-3 text-4xl sm:text-5xl">
            Cuéntanos tu idea{" "}
            <ArrowRight className="size-8 transition-transform group-hover:translate-x-2" />
          </span>
        </Link>
      </li>
    </ul>
  );
}
