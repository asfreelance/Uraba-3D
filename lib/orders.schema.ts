import { z } from "zod";
import { DEPARTMENTS, citiesOf } from "./colombia";
import { FILAMENTS, MATERIALS, filamentName } from "./catalog";
import { ESTIMATE, isCoupon } from "./pricing";

const phone = z
  .string()
  .trim()
  .min(7, "Escribe un teléfono válido")
  .max(20)
  .regex(/^[0-9+\s()-]+$/, "Solo números");
const optionalEmail = z
  .string()
  .trim()
  .max(120)
  .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Correo no válido")
  .optional();

/** Keeps only the digits of a Colombian mobile number typed after the +57 prefix. */
export function cleanCell(value: string): string {
  return value.replace(/\D/g, "");
}
const CELL = /^3\d{9}$/;

/** Files a customer may attach to an order: 3D models and reference pictures. */
export const UPLOAD_RULES = {
  bucket: "order-files",
  maxFiles: 6,
  maxBytes: 25 * 1024 * 1024,
  models: ["stl", "obj"],
  images: ["jpg", "jpeg", "png", "webp"],
} as const;
export type UploadKind = "modelo" | "imagen";

export function uploadKind(fileName: string): UploadKind | null {
  const dot = fileName.lastIndexOf(".");
  if (dot <= 0) return null;
  const ext = fileName.slice(dot + 1).toLowerCase();
  if ((UPLOAD_RULES.models as readonly string[]).includes(ext)) return "modelo";
  if ((UPLOAD_RULES.images as readonly string[]).includes(ext)) return "imagen";
  return null;
}

export function checkUpload(
  name: string,
  size: number,
): { ok: true; kind: UploadKind } | { ok: false; error: string } {
  const kind = uploadKind(name);
  if (!kind)
    return { ok: false, error: "Solo se aceptan modelos STL u OBJ e imágenes JPG, PNG o WebP." };
  if (!(size > 0)) return { ok: false, error: "Ese archivo está vacío." };
  if (size > UPLOAD_RULES.maxBytes) return { ok: false, error: "El archivo pesa más de 25 MB." };
  return { ok: true, kind };
}

const FILE_PATH = /^pedidos\/[0-9a-f-]{36}\/[a-z0-9._-]{1,80}$/;
const side = z.number().min(1).max(ESTIMATE.maxCm);

/** Optional extras of an order: a made-to-measure piece, attached files and a note. */
export const detailsSchema = z.object({
  notes: z.string().trim().max(1000),
  custom: z
    .object({
      materialId: z.string().refine((v) => MATERIALS.some((m) => m.id === v)),
      colorId: z.string().refine((v) => FILAMENTS.some((f) => f.id === v)),
      widthCm: side,
      heightCm: side,
      depthCm: side,
      qty: z.number().int().min(1).max(ESTIMATE.maxQty),
    })
    .nullable(),
  files: z
    .array(
      z.object({
        path: z.string().regex(FILE_PATH),
        name: z.string().min(1).max(120),
        kind: z.enum(["modelo", "imagen"]),
      }),
    )
    .max(UPLOAD_RULES.maxFiles),
});
export type OrderDetails = z.infer<typeof detailsSchema>;
export const NO_DETAILS: OrderDetails = { notes: "", custom: null, files: [] };

/** Short lines describing the extras, for the cart summary and the WhatsApp message. */
export function describeDetails(d: OrderDetails): string[] {
  const out: string[] = [];
  if (d.custom) {
    const material = MATERIALS.find((m) => m.id === d.custom?.materialId)?.name ?? "";
    out.push(
      `Pieza a medida: ${d.custom.qty} × ${d.custom.widthCm} × ${d.custom.heightCm} × ${d.custom.depthCm} cm en ${material} ${filamentName(d.custom.colorId).toLowerCase()} (por cotizar)`,
    );
  }
  const models = d.files.filter((f) => f.kind === "modelo").length;
  const images = d.files.length - models;
  if (models) out.push(`${models} ${models === 1 ? "modelo 3D adjunto" : "modelos 3D adjuntos"}`);
  if (images)
    out.push(`${images} ${images === 1 ? "imagen de referencia" : "imágenes de referencia"}`);
  if (d.notes.trim()) out.push(`Nota: ${d.notes.trim()}`);
  return out;
}

export const orderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .max(100)
    .regex(/^\S+(\s+\S+)+$/, "Escribe tu nombre y apellido"),
  phone: z
    .string()
    .max(30)
    .refine((v) => CELL.test(cleanCell(v)), "Escribe tu celular de 10 números, sin el +57"),
  phoneConfirm: z
    .string()
    .max(30)
    .refine((v) => cleanCell(v).length > 0, "Escribe tu celular otra vez"),
  department: z.string().refine((v) => DEPARTMENTS.includes(v), "Selecciona el departamento"),
  city: z.string().trim().min(2, "Selecciona la ciudad o municipio").max(80),
  address: z.string().trim().min(8, "Incluye calle o carrera, número y barrio").max(200),
  email: z
    .string()
    .trim()
    .max(120)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Escribe un correo válido para tu recibo"),
  privacy: z.boolean().refine((v) => v, "Acepta las políticas de privacidad"),
  coupon: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === "" || isCoupon(v), "Ese cupón no existe")
    .optional(),
  currency: z.enum(["COP", "USD"]),
  items: z
    .array(
      z.object({
        slug: z.string().max(80),
        colorId: z.string().max(30),
        qty: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(40),
  details: detailsSchema.optional(),
});
export type OrderData = z.infer<typeof orderSchema>;

/** Form fields in the order they appear, with the word used in the "Revisa:" summary. */
export const ORDER_FIELDS = [
  ["customerName", "nombre"],
  ["phone", "celular"],
  ["phoneConfirm", "confirmación del celular"],
  ["department", "departamento"],
  ["city", "ciudad"],
  ["address", "dirección"],
  ["email", "correo"],
  ["privacy", "aceptar las políticas de privacidad"],
  ["coupon", "cupón"],
  ["details", "detalles del pedido"],
] as const;

export type OrderCheck =
  { ok: true; data: OrderData } | { ok: false; errors: Record<string, string> };

/** Field checks plus the two rules that compare fields: both phones match and the city belongs to the department. */
export function validateOrder(raw: unknown): OrderCheck {
  const parsed = orderSchema.safeParse(raw);
  const errors: Record<string, string> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !(key in errors)) errors[key] = issue.message;
    }
  }
  const input = (raw ?? {}) as Record<string, unknown>;
  const text = (key: string) => (typeof input[key] === "string" ? (input[key] as string) : "");
  if (!errors["phoneConfirm"] && cleanCell(text("phoneConfirm")) !== cleanCell(text("phone"))) {
    errors["phoneConfirm"] = "Los dos celulares no coinciden";
  }
  if (
    !errors["department"] &&
    !errors["city"] &&
    !citiesOf(text("department")).includes(text("city").trim())
  ) {
    errors["city"] = "Selecciona la ciudad o municipio";
  }
  if (parsed.success && Object.keys(errors).length === 0) return { ok: true, data: parsed.data };
  return { ok: false, errors };
}

export const quoteSchema = z.object({
  customerName: z.string().trim().min(3, "Escribe tu nombre").max(100),
  phone,
  email: optionalEmail,
  city: z.string().trim().max(80).optional(),
  projectType: z.string().trim().min(2, "Elige el tipo de proyecto").max(60),
  material: z.string().trim().max(60).optional(),
  quantity: z.number().int().min(1, "Mínimo 1").max(10000),
  size: z.string().trim().max(80).optional(),
  description: z.string().trim().min(10, "Cuéntanos un poco más (mínimo 10 letras)").max(2000),
  source: z.string().trim().max(40),
});
