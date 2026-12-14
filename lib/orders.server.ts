import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { MATERIALS, cartSubtotal, filamentName, getProduct } from "./catalog";
import type { OrderData } from "./orders.schema";
import { UPLOAD_RULES, checkUpload, cleanCell } from "./orders.schema";
import { normalizeCoupon, orderTotal } from "./pricing";

function orderNumber(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return "U3D-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/** Gives the browser a one-time link to upload one order file straight to private storage. */
export async function signUpload(input: { name: string; size: number }) {
  const check = checkUpload(input.name, input.size);
  if (!check.ok) return { ok: false as const, error: check.error };
  const safe = input.name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9._-]+/g, "-")
    .slice(-80);
  const path = `pedidos/${crypto.randomUUID()}/${safe}`;
  const { data, error } = await supabaseAdmin.storage
    .from(UPLOAD_RULES.bucket)
    .createSignedUploadUrl(path);
  if (error || !data) {
    console.error("signUpload failed", error);
    return { ok: false as const, error: "No pudimos preparar la subida. Intenta de nuevo." };
  }
  return { ok: true as const, path, token: data.token, kind: check.kind };
}

export async function saveOrder(input: OrderData) {
  // Prices always come from the catalog, never from the browser.
  const lines = input.items.filter((l) => getProduct(l.slug));
  if (lines.length === 0) return { ok: false as const, error: "Tu carrito está vacío." };

  const subtotal = cartSubtotal(lines);
  const coupon = normalizeCoupon(input.coupon);
  const { discount, shipping, total } = orderTotal(subtotal, input.department, input.city, coupon);
  const number = orderNumber();
  const items = lines.map((l) => {
    const p = getProduct(l.slug)!;
    return {
      slug: p.slug,
      name: p.name,
      color: filamentName(l.colorId),
      qty: l.qty,
      unit_cop: p.priceCop,
    };
  });

  const d = input.details;
  const details =
    d && (d.custom || d.files.length > 0 || d.notes)
      ? {
          notes: d.notes,
          custom: d.custom
            ? {
                material:
                  MATERIALS.find((m) => m.id === d.custom?.materialId)?.name ?? d.custom.materialId,
                color: filamentName(d.custom.colorId),
                width_cm: d.custom.widthCm,
                height_cm: d.custom.heightCm,
                depth_cm: d.custom.depthCm,
                qty: d.custom.qty,
              }
            : null,
          files: d.files,
        }
      : null;

  const { error } = await supabaseAdmin.from("orders").insert({
    order_number: number,
    customer_name: input.customerName,
    phone: `+57${cleanCell(input.phone)}`,
    email: input.email,
    department: input.department,
    city: input.city,
    address: input.address,
    items,
    display_currency: input.currency,
    subtotal_cop: subtotal,
    shipping_cop: shipping,
    total_cop: total,
    coupon_code: discount > 0 ? coupon : null,
    discount_cop: discount,
    privacy_accepted_at: new Date().toISOString(),
    details,
  });
  if (error) {
    console.error("saveOrder failed", error);
    return { ok: false as const, error: "No pudimos guardar tu pedido. Intenta de nuevo." };
  }
  return { ok: true as const, orderNumber: number, subtotal, discount, shipping, total, items };
}

export type QuoteInput = {
  customerName: string;
  phone: string;
  email?: string | undefined;
  city?: string | undefined;
  projectType: string;
  material?: string | undefined;
  quantity: number;
  size?: string | undefined;
  description: string;
  source: string;
};

export async function saveQuote(input: QuoteInput) {
  const { error } = await supabaseAdmin.from("quote_requests").insert({
    customer_name: input.customerName,
    phone: input.phone,
    email: input.email || null,
    city: input.city || null,
    project_type: input.projectType,
    material: input.material || null,
    quantity: input.quantity,
    size: input.size || null,
    description: input.description,
    source: input.source,
  });
  if (error) {
    console.error("saveQuote failed", error);
    return { ok: false as const, error: "No pudimos enviar tu solicitud. Intenta de nuevo." };
  }
  return { ok: true as const };
}
