import { Link } from "@tanstack/react-router";
import { Moon, ShoppingBag, Sun } from "lucide-react";
import { FREE_SHIPPING_FROM, formatPrice, type Currency } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

const NAV = [
  { to: "/productos", label: "Productos" },
  { to: "/foto-a-3d", label: "Foto a 3D" },
  { to: "/cotizar", label: "Cotizar" },
] as const;

export function Header() {
  const { currency, setCurrency, theme, toggleTheme, count, setCartOpen, hydrated } = useStore();

  return (
    <>
      <div className="bg-ink text-bone">
        <p className="label-mono mx-auto max-w-7xl px-4 py-2 text-center">
          Envíos a toda Colombia · Gratis desde {formatPrice(FREE_SHIPPING_FROM, currency)} · Hecho
          en Urabá
        </p>
      </div>
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:grid-cols-[auto_minmax(0,1fr)_auto]">
          <Link
            to="/"
            aria-label="Urabá 3D, inicio"
            className="w-28 text-foreground transition-opacity hover:opacity-70 md:w-32"
          >
            <Logo />
          </Link>

          <nav
            aria-label="Principal"
            className="order-last col-span-2 flex gap-1 overflow-x-auto md:order-none md:col-span-1 md:justify-center"
          >
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "bg-foreground !text-background" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <div
              role="group"
              aria-label="Moneda"
              className="flex rounded-full border p-0.5 font-mono text-xs"
            >
              {(["COP", "USD"] as Currency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={currency === c}
                  onClick={() => setCurrency(c)}
                  className={cn(
                    "cursor-pointer rounded-full px-2.5 py-1.5 font-semibold transition-colors",
                    currency === c
                      ? "bg-lime text-ink"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Cambiar a modo día" : "Cambiar a modo noche"}
              className="grid size-9 cursor-pointer place-items-center rounded-full border transition-transform hover:rotate-12 hover:bg-secondary"
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir carrito, ${count} productos`}
              className="relative grid size-9 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105"
            >
              <ShoppingBag className="size-4" />
              {hydrated && count > 0 ? (
                <span
                  key={count}
                  className="absolute -right-1.5 -top-1.5 grid min-w-5 animate-in zoom-in-50 place-items-center rounded-full bg-lime px-1 font-mono text-[11px] font-bold text-ink ring-2 ring-background"
                >
                  {count}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
