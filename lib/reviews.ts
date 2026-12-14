// Simulated customer reviews, requested by the owner as sample content until real ones arrive.
export type Review = {
  id: string;
  name: string;
  city: string;
  rating: 4 | 5;
  text: string;
  slug: string;
};

export const REVIEWS: Review[] = [
  {
    id: "r1",
    name: "Laura M.",
    city: "Apartadó",
    rating: 5,
    slug: "maceta-faceta",
    text: "La maceta se ve mucho mejor en persona. Pedí dos en color hueso y ya quiero la tercera.",
  },
  {
    id: "r2",
    name: "Andrés P.",
    city: "Medellín",
    rating: 5,
    slug: "maceta-faceta",
    text: "Llegó bien empacada y el acabado es muy limpio, casi no se notan las capas.",
  },
  {
    id: "r3",
    name: "Camila R.",
    city: "Turbo",
    rating: 5,
    slug: "llavero-personalizado",
    text: "Hice 30 llaveros con el logo de mi negocio y quedaron iguales al diseño. Respondieron rapidísimo.",
  },
  {
    id: "r4",
    name: "Jorge L.",
    city: "Montería",
    rating: 4,
    slug: "llavero-personalizado",
    text: "Buen detalle para regalar. El envío tardó un día más de lo esperado, pero me avisaron.",
  },
  {
    id: "r5",
    name: "Valentina S.",
    city: "Bogotá",
    rating: 5,
    slug: "lampara-litofania",
    text: "Mandé una foto de mis abuelos y cuando prendimos la lámpara mi mamá lloró. Hermoso regalo.",
  },
  {
    id: "r6",
    name: "Sebastián G.",
    city: "Carepa",
    rating: 5,
    slug: "lampara-litofania",
    text: "No creía que una foto se pudiera ver así con luz. Me mostraron cómo iba a quedar antes de imprimir.",
  },
  {
    id: "r7",
    name: "Daniela T.",
    city: "Cali",
    rating: 5,
    slug: "dragon-articulado",
    text: "Mi hijo no lo suelta. Se mueve completo y el color cambia con la luz.",
  },
  {
    id: "r8",
    name: "Mateo C.",
    city: "Chigorodó",
    rating: 4,
    slug: "dragon-articulado",
    text: "Muy bien hecho, las articulaciones no se traban. Lo pediría un poco más grande la próxima.",
  },
  {
    id: "r9",
    name: "Paula H.",
    city: "Barranquilla",
    rating: 5,
    slug: "organizador-hexagonal",
    text: "Por fin tengo el escritorio en orden. Los módulos encajan firmes y pedí más para los cables.",
  },
  {
    id: "r10",
    name: "Felipe A.",
    city: "Apartadó",
    rating: 5,
    slug: "soporte-celular",
    text: "Lo uso para las videollamadas. La bisagra aguanta el celular sin moverse.",
  },
  {
    id: "r11",
    name: "Natalia V.",
    city: "Pereira",
    rating: 4,
    slug: "soporte-celular",
    text: "Práctico y liviano. Me gustaría que tuviera más colores, pero el negro quedó elegante.",
  },
  {
    id: "r12",
    name: "Santiago B.",
    city: "Necoclí",
    rating: 5,
    slug: "soporte-audifonos",
    text: "Firme y bonito, no se voltea. Se nota que revisan cada pieza antes de enviarla.",
  },
  {
    id: "r13",
    name: "Juliana O.",
    city: "Bucaramanga",
    rating: 5,
    slug: "figura-personalizada",
    text: "La figura de mi perrita quedó igualita, hasta la mancha de la oreja. Me enviaron el diseño para aprobarlo.",
  },
  {
    id: "r14",
    name: "Carlos E.",
    city: "Medellín",
    rating: 5,
    slug: "figura-personalizada",
    text: "La pedí para un cumpleaños y fue el mejor regalo de la fiesta. Excelente atención por WhatsApp.",
  },
  {
    id: "r15",
    name: "Mariana D.",
    city: "Cartagena",
    rating: 5,
    slug: "organizador-hexagonal",
    text: "Llegó a Cartagena en buen estado y en el color que pedí. Muy recomendados.",
  },
  {
    id: "r16",
    name: "Esteban Q.",
    city: "Turbo",
    rating: 5,
    slug: "soporte-audifonos",
    text: "Me cotizaron una versión más alta para mis audífonos y la hicieron sin problema.",
  },
];

export function reviewsFor(slug: string): Review[] {
  return REVIEWS.filter((r) => r.slug === slug);
}

/** Average with one decimal and number of reviews; pass a slug for one product. */
export function ratingOf(slug?: string): { average: number; count: number } {
  const list = slug ? reviewsFor(slug) : REVIEWS;
  if (list.length === 0) return { average: 0, count: 0 };
  const sum = list.reduce((n, r) => n + r.rating, 0);
  return { average: Math.round((sum / list.length) * 10) / 10, count: list.length };
}
