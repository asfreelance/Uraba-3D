// Business settings shown across the site. WhatsApp number given by the owner.
export const SITE = {
  name: "Urabá 3D",
  fullName: "Urabá 3D Studios",
  region: "Urabá, Antioquia",
  whatsappNumber: "573113584262",
  whatsappDisplay: "+57 311 358 4262",
  /** Nequi number customers pay to; null means it is shared by WhatsApp after the order. */
  nequiNumber: null as string | null,
  /** Days of warranty against printing defects. */
  warrantyDays: 30,
} as const;

export function whatsappLink(message: string): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const GUARANTEES = [
  {
    id: "defectos",
    title: `Garantía de ${SITE.warrantyDays} días`,
    text: "Si tu pieza tiene un defecto de impresión, la volvemos a imprimir sin costo.",
  },
  {
    id: "envio",
    title: "Llega bien o la reponemos",
    text: "Si se daña en el camino, envíanos una foto al recibirla y te mandamos otra.",
  },
  {
    id: "aprobacion",
    title: "Apruebas antes de imprimir",
    text: "En las piezas personalizadas ves el diseño primero. No imprimimos hasta que digas que sí.",
  },
  {
    id: "asesoria",
    title: "Una persona te responde",
    text: "Resolvemos tus dudas por WhatsApp antes y después de la compra.",
  },
] as const;
