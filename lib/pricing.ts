// Money and shipping rules. Prices are stored in COP; USD is a display conversion.
export type Currency = "COP" | "USD";

/** COP per 1 USD used for the price toggle. */
export const USD_RATE = 4000;
/** Orders at or above this subtotal (COP) ship free anywhere in Colombia. */
export const FREE_SHIPPING_FROM = 200_000;

export const SHIPPING_RATES = {
  uraba: 6_000,
  antioquia: 12_000,
  nacional: 16_000,
} as const;
export type ShippingZone = keyof typeof SHIPPING_RATES;

const URABA_CITIES = [
  "apartado",
  "turbo",
  "carepa",
  "chigorodo",
  "necocli",
  "mutata",
  "san pedro de uraba",
  "arboletes",
  "san juan de uraba",
  "murindo",
  "vigia del fuerte",
];

export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function convert(cop: number, currency: Currency): number {
  return currency === "USD" ? Math.round((cop / USD_RATE) * 100) / 100 : cop;
}

function thousands(n: number, sep: string): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

export function formatPrice(cop: number, currency: Currency): string {
  if (currency === "USD") {
    const [whole = "0", cents = "00"] = convert(cop, "USD").toFixed(2).split(".");
    return `US$${thousands(Number(whole), ",")}.${cents}`;
  }
  return `$${thousands(Math.round(cop), ".")}`;
}

export function shippingZone(department: string, city: string): ShippingZone {
  if (normalize(department) !== "antioquia") return "nacional";
  return URABA_CITIES.includes(normalize(city)) ? "uraba" : "antioquia";
}

export function shippingCost(subtotalCop: number, department: string, city: string): number {
  if (subtotalCop <= 0) return 0;
  if (subtotalCop >= FREE_SHIPPING_FROM) return 0;
  return SHIPPING_RATES[shippingZone(department, city)];
}

/** Coupon codes and the percent they take off the products subtotal. */
export const COUPONS: Record<string, number> = {
  URABA10: 10,
};

export function normalizeCoupon(code: string | undefined): string {
  return (code ?? "").trim().toUpperCase();
}

export function isCoupon(code: string | undefined): boolean {
  return normalizeCoupon(code) in COUPONS;
}

/** Discount in COP for a coupon; unknown or empty codes give 0. */
export function couponDiscount(code: string | undefined, subtotalCop: number): number {
  const percent = COUPONS[normalizeCoupon(code)];
  return percent ? Math.round((subtotalCop * percent) / 100) : 0;
}

/** What the customer pays in COP. Shipping is decided on the products subtotal, before the coupon. */
export function orderTotal(subtotalCop: number, department: string, city: string, coupon?: string) {
  const discount = couponDiscount(coupon, subtotalCop);
  const shipping = shippingCost(subtotalCop, department, city);
  return { discount, shipping, total: subtotalCop - discount + shipping };
}

/** Quick price estimator shown on the home page. It is a guide, never the charged price. */
export const ESTIMATE = {
  baseCop: 6_000,
  minCm: 3,
  maxCm: 25,
  /** The shown range is the estimate minus and plus this share. */
  spread: 0.15,
  /** From this many units the estimate takes `bulkPercent` off. */
  bulkFrom: 5,
  bulkPercent: 10,
  maxQty: 50,
} as const;

export const FINISHES = [
  { id: "rapido", name: "Rápido", layer: "0,28 mm", factor: 0.9 },
  { id: "estandar", name: "Estándar", layer: "0,2 mm", factor: 1 },
  { id: "fino", name: "Fino", layer: "0,12 mm", factor: 1.25 },
] as const;
export type FinishId = (typeof FINISHES)[number]["id"];

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

/** Estimated price range in COP for a custom piece, from its longest side, material, finish and quantity. */
export function estimatePrice(input: {
  sizeCm: number;
  copPerCm2: number;
  finishId: FinishId;
  qty: number;
}) {
  const size = Math.min(ESTIMATE.maxCm, Math.max(ESTIMATE.minCm, input.sizeCm));
  const qty = Math.min(ESTIMATE.maxQty, Math.max(1, Math.floor(input.qty)));
  const factor = FINISHES.find((f) => f.id === input.finishId)?.factor ?? 1;
  const unit = roundTo((ESTIMATE.baseCop + size * size * input.copPerCm2) * factor, 500);
  const bulk = qty >= ESTIMATE.bulkFrom;
  const total = unit * qty * (bulk ? 1 - ESTIMATE.bulkPercent / 100 : 1);
  return {
    unit,
    bulk,
    low: roundTo(total * (1 - ESTIMATE.spread), 1000),
    high: roundTo(total * (1 + ESTIMATE.spread), 1000),
  };
}
