import { describe, expect, it } from "vitest";
import { cartSubtotal } from "@/lib/catalog";
import { formatPrice, shippingCost, shippingZone, convert, estimatePrice } from "@/lib/pricing";

describe("precios en COP y USD", () => {
  it("muestra pesos con punto de miles", () => {
    expect(formatPrice(28000, "COP")).toBe("$28.000");
    expect(formatPrice(1250000, "COP")).toBe("$1.250.000");
  });
  it("convierte a dólares con la tasa fija", () => {
    expect(convert(28000, "USD")).toBe(7);
    expect(formatPrice(95000, "USD")).toBe("US$23.75");
  });
});

describe("envíos nacionales", () => {
  it("reconoce la zona por departamento y ciudad", () => {
    expect(shippingZone("Antioquia", "Apartadó")).toBe("uraba");
    expect(shippingZone("Antioquia", "Medellín")).toBe("antioquia");
    expect(shippingZone("Valle del Cauca", "Cali")).toBe("nacional");
  });
  it("cobra según la zona y es gratis desde $200.000", () => {
    expect(shippingCost(50000, "Antioquia", "Turbo")).toBe(6000);
    expect(shippingCost(50000, "Antioquia", "Medellín")).toBe(12000);
    expect(shippingCost(50000, "Bogotá D.C.", "Bogotá")).toBe(16000);
    expect(shippingCost(200000, "Bogotá D.C.", "Bogotá")).toBe(0);
    expect(shippingCost(0, "Bogotá D.C.", "Bogotá")).toBe(0);
  });
});

describe("carrito", () => {
  it("suma el subtotal con los precios del catálogo e ignora productos desconocidos", () => {
    expect(
      cartSubtotal([
        { slug: "maceta-faceta", colorId: "hueso", qty: 2 },
        { slug: "llavero-personalizado", colorId: "lima", qty: 3 },
        { slug: "no-existe", colorId: "lima", qty: 1 },
      ]),
    ).toBe(28000 * 2 + 9000 * 3);
  });
});

describe("calculadora de precio estimado", () => {
  it("calcula el valor por unidad y el rango de más o menos 15 %", () => {
    // 6.000 + 10² × 180 = 24.000
    expect(estimatePrice({ sizeCm: 10, copPerCm2: 180, finishId: "estandar", qty: 1 })).toEqual({
      unit: 24000,
      bulk: false,
      low: 20000,
      high: 28000,
    });
  });
  it("el acabado fino sube el valor un 25 %", () => {
    expect(estimatePrice({ sizeCm: 20, copPerCm2: 220, finishId: "fino", qty: 1 }).unit).toBe(
      117500,
    );
  });
  it("desde 5 unidades descuenta el 10 %", () => {
    const r = estimatePrice({ sizeCm: 10, copPerCm2: 180, finishId: "estandar", qty: 5 });
    expect(r.bulk).toBe(true);
    expect(r.low).toBe(92000);
    expect(r.high).toBe(124000);
    expect(estimatePrice({ sizeCm: 10, copPerCm2: 180, finishId: "estandar", qty: 4 }).bulk).toBe(
      false,
    );
  });
  it("no sale del tamaño permitido", () => {
    const max = estimatePrice({ sizeCm: 25, copPerCm2: 180, finishId: "estandar", qty: 1 });
    expect(estimatePrice({ sizeCm: 90, copPerCm2: 180, finishId: "estandar", qty: 1 })).toEqual(
      max,
    );
  });
});
