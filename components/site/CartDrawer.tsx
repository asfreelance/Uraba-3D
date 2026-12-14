import { Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, Truck } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { FILAMENTS, PRODUCTS, filamentName, getProduct } from "@/lib/catalog";
import { FREE_SHIPPING_FROM, formatPrice } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { Price } from "./Price";

export function FreeShippingBar() {
  const { subtotal, currency } = useStore();
  const missing = Math.max(0, FREE_SHIPPING_FROM - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100);
  return (
    <div className="rounded-lg border bg-secondary/60 p-3">
      <p className="flex items-center gap-2 text-sm">
        <Truck className="size-4 shrink-0" />
        {missing > 0 ? (
          <span>
            Te faltan <strong>{formatPrice(missing, currency)}</strong> para el envío gratis
          </span>
        ) : (
          <strong>¡Tienes envío gratis a toda Colombia!</strong>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10">
        <div
          className="h-full rounded-full bg-lime-deep transition-[width] duration-500 dark:bg-lime"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function QtyStepper({
  qty,
  onChange,
  label,
}: {
  qty: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="inline-flex shrink-0 items-center rounded-full border">
      <button
        type="button"
        aria-label={`Quitar una unidad de ${label}`}
        onClick={() => onChange(qty - 1)}
        className="grid size-8 cursor-pointer place-items-center rounded-full hover:bg-secondary"
      >
        <Minus className="size-3.5" />
      </button>
      <span className="w-7 text-center font-mono text-sm" aria-live="polite">
        {qty}
      </span>
      <button
        type="button"
        aria-label={`Agregar una unidad de ${label}`}
        onClick={() => onChange(qty + 1)}
        className="grid size-8 cursor-pointer place-items-center rounded-full hover:bg-secondary"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function CartLines() {
  const { lines, setQty, remove } = useStore();
  return (
    <ul className="divide-y">
      {lines.map((line) => {
        const p = getProduct(line.slug);
        if (!p) return null;
        return (
          <li
            key={`${line.slug}-${line.colorId}`}
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-4"
          >
            <img
              src={p.image}
              alt=""
              width={72}
              height={72}
              loading="lazy"
              className="size-18 rounded-lg object-cover"
            />
            <div className="min-w-0">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <p className="truncate font-semibold">{p.name}</p>
                <button
                  type="button"
                  aria-label={`Eliminar ${p.name}`}
                  onClick={() => remove(line.slug, line.colorId)}
                  className="cursor-pointer text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <p className="text-sm text-muted-foreground">
                Color: {filamentName(line.colorId)} · <Price cop={p.priceCop} /> c/u
              </p>
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                <QtyStepper
                  qty={line.qty}
                  onChange={(n) => setQty(line.slug, line.colorId, n)}
                  label={p.name}
                />
                <Price cop={p.priceCop * line.qty} className="font-mono text-sm font-semibold" />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CartDrawer() {
  const { cartOpen, setCartOpen, lines, subtotal, count, add } = useStore();
  const suggestion = PRODUCTS.find((p) => !lines.some((l) => l.slug === p.slug));

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b p-5 text-left">
          <SheetTitle className="font-display text-3xl font-black uppercase">Tu carrito</SheetTitle>
          <SheetDescription>
            {count === 0
              ? "Aún no has agregado productos."
              : `${count} ${count === 1 ? "producto" : "productos"}`}
          </SheetDescription>
        </SheetHeader>

        {count === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="hatch size-24 rounded-full text-foreground/25" />
            <p className="text-muted-foreground">
              Elige una pieza o cuéntanos tu idea y la imprimimos.
            </p>
            <Link
              to="/productos"
              onClick={() => setCartOpen(false)}
              className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground"
            >
              Ver productos
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              <div className="pt-4">
                <FreeShippingBar />
              </div>
              <CartLines />
              {suggestion ? (
                <div className="mb-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-dashed p-3">
                  <img
                    src={suggestion.image}
                    alt=""
                    width={48}
                    height={48}
                    loading="lazy"
                    className="size-12 rounded-md object-cover"
                  />
                  <div className="min-w-0">
                    <p className="label-mono text-muted-foreground">Súmale</p>
                    <p className="truncate text-sm font-semibold">{suggestion.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => add(suggestion.slug, FILAMENTS[0].id)}
                    className="shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-sm font-semibold hover:bg-accent hover:text-accent-foreground"
                  >
                    + <Price cop={suggestion.priceCop} />
                  </button>
                </div>
              ) : null}
            </div>
            <div className="border-t p-5">
              <div className="flex items-baseline justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <Price cop={subtotal} className="font-mono text-xl font-semibold" />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                El envío se calcula con tu ciudad en el siguiente paso.
              </p>
              <Link
                to="/carrito"
                onClick={() => setCartOpen(false)}
                className="mt-4 block rounded-full bg-primary py-3.5 text-center font-semibold text-primary-foreground transition-transform hover:scale-[1.02]"
              >
                Finalizar pedido
              </Link>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-2 w-full cursor-pointer py-2 text-sm text-muted-foreground underline-offset-4 hover:underline"
              >
                Seguir comprando
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
