import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cartSubtotal, getProduct, type CartLine } from "./catalog";
import type { Currency } from "./pricing";

type Theme = "light" | "dark";

type Store = {
  hydrated: boolean;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  theme: Theme;
  toggleTheme: () => void;
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (slug: string, colorId: string, qty?: number) => void;
  setQty: (slug: string, colorId: string, qty: number) => void;
  setColor: (slug: string, from: string, to: string) => void;
  remove: (slug: string, colorId: string) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
};

const Ctx = createContext<Store | null>(null);
const CART_KEY = "uraba3d-cart";
const CURRENCY_KEY = "uraba3d-currency";
const THEME_KEY = "uraba3d-theme";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [currency, setCurrencyState] = useState<Currency>("COP");
  const [theme, setTheme] = useState<Theme>("dark");
  const [lines, setLines] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Browser storage is read after mount so the server and first client render match.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as CartLine[];
      if (Array.isArray(saved)) setLines(saved.filter((l) => getProduct(l.slug) && l.qty > 0));
      if (localStorage.getItem(CURRENCY_KEY) === "USD") setCurrencyState("USD");
    } catch {
      /* ignore corrupted storage */
    }
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem(CURRENCY_KEY, c);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      localStorage.setItem(THEME_KEY, next);
      return next;
    });
  }, []);

  const add = useCallback((slug: string, colorId: string, qty = 1) => {
    setLines((prev) => {
      const found = prev.find((l) => l.slug === slug && l.colorId === colorId);
      if (found) {
        return prev.map((l) => (l === found ? { ...l, qty: Math.min(50, l.qty + qty) } : l));
      }
      return [...prev, { slug, colorId, qty }];
    });
  }, []);

  const setQty = useCallback((slug: string, colorId: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => !(l.slug === slug && l.colorId === colorId))
        : prev.map((l) =>
            l.slug === slug && l.colorId === colorId ? { ...l, qty: Math.min(50, qty) } : l,
          ),
    );
  }, []);

  // Changing a line to a color that is already in the cart merges both lines.
  const setColor = useCallback((slug: string, from: string, to: string) => {
    setLines((prev) => {
      const line = prev.find((l) => l.slug === slug && l.colorId === from);
      if (!line || from === to) return prev;
      const target = prev.find((l) => l.slug === slug && l.colorId === to);
      if (!target) return prev.map((l) => (l === line ? { ...l, colorId: to } : l));
      return prev
        .filter((l) => l !== line)
        .map((l) => (l === target ? { ...l, qty: Math.min(50, l.qty + line.qty) } : l));
    });
  }, []);

  const remove = useCallback((slug: string, colorId: string) => {
    setLines((prev) => prev.filter((l) => !(l.slug === slug && l.colorId === colorId)));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Store>(
    () => ({
      hydrated,
      currency,
      setCurrency,
      theme,
      toggleTheme,
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: cartSubtotal(lines),
      add,
      setQty,
      setColor,
      remove,
      clear,
      cartOpen,
      setCartOpen,
    }),
    [
      hydrated,
      currency,
      setCurrency,
      theme,
      toggleTheme,
      lines,
      add,
      setQty,
      setColor,
      remove,
      clear,
      cartOpen,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
