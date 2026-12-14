import { describe, expect, it } from "vitest";
import { validateOrder } from "@/lib/orders.schema";
import { couponDiscount, orderTotal } from "@/lib/pricing";
import { ratingOf, reviewsFor } from "@/lib/reviews";

const good = {
  customerName: "María Gómez",
  phone: "300 123 4567",
  phoneConfirm: "3001234567",
  department: "Antioquia",
  city: "Apartadó",
  address: "Calle 10 # 5-20, barrio Centro",
  email: "maria@ejemplo.com",
  privacy: true,
  coupon: "",
  currency: "COP",
  items: [{ slug: "maceta-faceta", colorId: "lima", qty: 1 }],
};
const errorsOf = (change: Record<string, unknown>) => {
  const check = validateOrder({ ...good, ...change });
  return check.ok ? [] : Object.keys(check.errors);
};

describe("datos para el envío", () => {
  it("acepta un pedido con todos los datos", () => {
    expect(validateOrder(good).ok).toBe(true);
  });
  it("pide nombre y apellido", () => {
    expect(errorsOf({ customerName: "María" })).toEqual(["customerName"]);
  });
  it("pide un celular colombiano de 10 números", () => {
    expect(errorsOf({ phone: "12345", phoneConfirm: "12345" })).toEqual(["phone"]);
  });
  it("exige que la confirmación del celular coincida", () => {
    expect(errorsOf({ phoneConfirm: "3001234568" })).toEqual(["phoneConfirm"]);
  });
  it("exige una ciudad del departamento elegido", () => {
    expect(errorsOf({ department: "Valle del Cauca" })).toEqual(["city"]);
  });
  it("exige correo y aceptar las políticas de privacidad", () => {
    expect(errorsOf({ email: "", privacy: false })).toEqual(["email", "privacy"]);
  });
  it("rechaza un cupón que no existe", () => {
    expect(errorsOf({ coupon: "NOEXISTE" })).toEqual(["coupon"]);
  });
});

describe("cupón", () => {
  it("descuenta el porcentaje del subtotal y no distingue mayúsculas", () => {
    expect(couponDiscount(" uraba10 ", 50000)).toBe(5000);
    expect(couponDiscount("NOEXISTE", 50000)).toBe(0);
    expect(couponDiscount(undefined, 50000)).toBe(0);
  });
  it("resta el cupón y suma el envío en el total", () => {
    expect(orderTotal(50000, "Antioquia", "Turbo", "URABA10")).toEqual({
      discount: 5000,
      shipping: 6000,
      total: 51000,
    });
    expect(orderTotal(50000, "Antioquia", "Turbo")).toEqual({
      discount: 0,
      shipping: 6000,
      total: 56000,
    });
  });
});

describe("reseñas", () => {
  it("promedia las estrellas de cada producto con un decimal", () => {
    expect(reviewsFor("dragon-articulado")).toHaveLength(2);
    expect(ratingOf("dragon-articulado")).toEqual({ average: 4.5, count: 2 });
    expect(ratingOf("no-existe")).toEqual({ average: 0, count: 0 });
  });
});

import { checkUpload, describeDetails } from "@/lib/orders.schema";

describe("detalles del pedido", () => {
  const file = {
    path: "pedidos/123e4567-e89b-12d3-a456-426614174000/pieza.stl",
    name: "pieza.stl",
    kind: "modelo",
  };
  const custom = {
    materialId: "petg",
    colorId: "negro",
    widthCm: 10,
    heightCm: 5,
    depthCm: 3,
    qty: 2,
  };
  it("acepta una pieza a medida con archivos y nota", () => {
    expect(errorsOf({ details: { notes: "Es un regalo", custom, files: [file] } })).toEqual([]);
  });
  it("solo recibe modelos STL u OBJ e imágenes", () => {
    expect(checkUpload("pieza.STL", 1000)).toEqual({ ok: true, kind: "modelo" });
    expect(checkUpload("pieza.obj", 1000)).toEqual({ ok: true, kind: "modelo" });
    expect(checkUpload("foto.jpg", 1000)).toEqual({ ok: true, kind: "imagen" });
    expect(checkUpload("virus.exe", 1000).ok).toBe(false);
    expect(checkUpload("stl", 1000).ok).toBe(false);
  });
  it("rechaza archivos de más de 25 MB", () => {
    expect(checkUpload("pieza.stl", 25 * 1024 * 1024).ok).toBe(true);
    expect(checkUpload("pieza.stl", 25 * 1024 * 1024 + 1).ok).toBe(false);
  });
  it("rechaza medidas fuera de 1 a 25 cm y más de 6 archivos", () => {
    expect(
      errorsOf({ details: { notes: "", custom: { ...custom, widthCm: 26 }, files: [] } }),
    ).toEqual(["details"]);
    expect(
      errorsOf({ details: { notes: "", custom: { ...custom, depthCm: 0 }, files: [] } }),
    ).toEqual(["details"]);
    expect(errorsOf({ details: { notes: "", custom: null, files: Array(7).fill(file) } })).toEqual([
      "details",
    ]);
  });
  it("no acepta rutas de archivo inventadas", () => {
    expect(
      errorsOf({
        details: { notes: "", custom: null, files: [{ ...file, path: "otros/secreto.stl" }] },
      }),
    ).toEqual(["details"]);
  });
  it("resume los detalles para el mensaje del pedido", () => {
    expect(describeDetails({ notes: "", custom, files: [file] } as never)).toEqual([
      "Pieza a medida: 2 × 10 × 5 × 3 cm en PETG negro (por cotizar)",
      "1 modelo 3D adjunto",
    ]);
  });
});
