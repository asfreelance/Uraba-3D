import maceta from "@/assets/products/maceta-faceta.jpg.asset.json";
import soporteCelular from "@/assets/products/soporte-celular.jpg.asset.json";
import llavero from "@/assets/products/llavero-personalizado.jpg.asset.json";
import lampara from "@/assets/products/lampara-litofania.jpg.asset.json";
import dragon from "@/assets/products/dragon-articulado.jpg.asset.json";
import organizador from "@/assets/products/organizador-hexagonal.jpg.asset.json";
import audifonos from "@/assets/products/soporte-audifonos.jpg.asset.json";
import figura from "@/assets/products/figura-personalizada.jpg.asset.json";

export type CategoryId = "hogar" | "escritorio" | "personalizados" | "coleccionables";

export const CATEGORIES: { id: CategoryId; name: string; blurb: string }[] = [
  { id: "hogar", name: "Hogar", blurb: "Piezas para darle carácter a tus espacios" },
  { id: "escritorio", name: "Escritorio", blurb: "Orden y soporte para tu setup" },
  { id: "personalizados", name: "Personalizados", blurb: "Con tu nombre, tu foto o tu idea" },
  { id: "coleccionables", name: "Coleccionables", blurb: "Figuras y juguetes articulados" },
];

export const FILAMENTS = [
  { id: "lima", name: "Lima", swatch: "oklch(0.89 0.21 128)" },
  { id: "negro", name: "Negro", swatch: "oklch(0.2 0.01 115)" },
  { id: "hueso", name: "Hueso", swatch: "oklch(0.95 0.02 95)" },
  { id: "coral", name: "Coral", swatch: "oklch(0.72 0.17 35)" },
  { id: "azul", name: "Azul mar", swatch: "oklch(0.6 0.13 235)" },
] as const;
export type FilamentId = (typeof FILAMENTS)[number]["id"];

export type Product = {
  slug: string;
  name: string;
  category: CategoryId;
  priceCop: number;
  image: string;
  short: string;
  description: string;
  specs: { label: string; value: string }[];
  featured?: boolean;
  badge?: string;
};

export const PRODUCTS: Product[] = [
  {
    slug: "maceta-faceta",
    name: "Maceta Faceta",
    category: "hogar",
    priceCop: 28_000,
    image: maceta.url,
    short: "Maceta geométrica para suculentas",
    description:
      "Una maceta de caras facetadas que atrapa la luz de forma distinta a cada hora del día. Incluye orificio de drenaje y plato base.",
    specs: [
      { label: "Tamaño", value: "10 × 10 × 9 cm" },
      { label: "Material", value: "PLA" },
      { label: "Capa", value: "0,2 mm" },
    ],
    featured: true,
    badge: "Más pedido",
  },
  {
    slug: "soporte-celular",
    name: "Soporte Ajustable",
    category: "escritorio",
    priceCop: 22_000,
    image: soporteCelular.url,
    short: "Soporte de celular con ángulo regulable",
    description:
      "Soporte plegable con bisagra impresa en una sola pieza. Sirve para celular o tablet pequeña, en vertical u horizontal.",
    specs: [
      { label: "Tamaño", value: "9 × 7 × 11 cm" },
      { label: "Material", value: "PETG" },
      { label: "Capa", value: "0,2 mm" },
    ],
    featured: true,
  },
  {
    slug: "llavero-personalizado",
    name: "Llavero con tu Nombre",
    category: "personalizados",
    priceCop: 9_000,
    image: llavero.url,
    short: "Llavero con nombre, logo o frase",
    description:
      "Cuéntanos el texto o envíanos tu logo y lo imprimimos en relieve a dos colores. Ideal para regalos y recordatorios de eventos.",
    specs: [
      { label: "Tamaño", value: "Hasta 7 cm" },
      { label: "Material", value: "PLA" },
      { label: "Texto", value: "Hasta 12 letras" },
    ],
    featured: true,
    badge: "Personalizable",
  },
  {
    slug: "lampara-litofania",
    name: "Lámpara Litofanía",
    category: "personalizados",
    priceCop: 95_000,
    image: lampara.url,
    short: "Tu foto revelada con luz",
    description:
      "Convertimos tu foto en un relieve translúcido que solo aparece al encender la lámpara. Incluye base con luz LED cálida.",
    specs: [
      { label: "Tamaño", value: "12 × 15 cm" },
      { label: "Material", value: "PLA blanco" },
      { label: "Luz", value: "LED cálida USB" },
    ],
    featured: true,
    badge: "Con tu foto",
  },
  {
    slug: "dragon-articulado",
    name: "Dragón Articulado",
    category: "coleccionables",
    priceCop: 38_000,
    image: dragon.url,
    short: "Se mueve recién salido de la impresora",
    description:
      "Dragón flexible impreso de una sola vez, sin ensamblar. Cada segmento se articula y el filamento seda cambia de tono con la luz.",
    specs: [
      { label: "Largo", value: "30 cm" },
      { label: "Material", value: "PLA seda" },
      { label: "Capa", value: "0,16 mm" },
    ],
  },
  {
    slug: "organizador-hexagonal",
    name: "Organizador Panal",
    category: "escritorio",
    priceCop: 45_000,
    image: organizador.url,
    short: "Módulos hexagonales que se encajan",
    description:
      "Juego de módulos hexagonales para lápices, herramientas y cables. Puedes sumar más módulos cuando tu escritorio crezca.",
    specs: [
      { label: "Incluye", value: "5 módulos" },
      { label: "Material", value: "PLA" },
      { label: "Capa", value: "0,24 mm" },
    ],
  },
  {
    slug: "soporte-audifonos",
    name: "Soporte para Audífonos",
    category: "escritorio",
    priceCop: 42_000,
    image: audifonos.url,
    short: "Descansa tus audífonos con estilo",
    description:
      "Soporte de curvas continuas con base ancha para que no se voltee. La zona de apoyo es redondeada para cuidar la diadema.",
    specs: [
      { label: "Alto", value: "25 cm" },
      { label: "Material", value: "PETG" },
      { label: "Capa", value: "0,2 mm" },
    ],
  },
  {
    slug: "figura-personalizada",
    name: "Figura de tu Mascota",
    category: "coleccionables",
    priceCop: 120_000,
    image: figura.url,
    short: "Una figura hecha a partir de tus fotos",
    description:
      "Envíanos fotos de tu mascota y modelamos una figura estilizada con su pose. Te mostramos el diseño antes de imprimir.",
    specs: [
      { label: "Alto", value: "12 cm" },
      { label: "Material", value: "PLA" },
      { label: "Diseño", value: "Incluido" },
    ],
    badge: "A medida",
  },
];

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export type CartLine = { slug: string; colorId: string; qty: number };

export function filamentName(id: string): string {
  return FILAMENTS.find((f) => f.id === id)?.name ?? id;
}

/** Subtotal in COP from catalog prices; lines for unknown products count as zero. */
export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + (getProduct(l.slug)?.priceCop ?? 0) * l.qty, 0);
}

/** Printing materials. `copPerCm2` feeds the price estimator; ratings go from 1 to 5. */
export const MATERIALS = [
  {
    id: "pla",
    name: "PLA",
    tagline: "El de todos los días",
    text: "Colores vivos y buen detalle. Ideal para decoración, figuras, regalos y maquetas.",
    uses: ["Decoración", "Figuras", "Llaveros", "Maquetas"],
    strength: 3,
    flex: 1,
    detail: 5,
    copPerCm2: 180,
  },
  {
    id: "petg",
    name: "PETG",
    tagline: "Resistente al uso",
    text: "Aguanta golpes, humedad y calor moderado. Para soportes, repuestos y piezas que trabajan.",
    uses: ["Repuestos", "Soportes", "Exteriores", "Herramientas"],
    strength: 5,
    flex: 2,
    detail: 4,
    copPerCm2: 220,
  },
  {
    id: "seda",
    name: "PLA seda",
    tagline: "Brillo que cambia con la luz",
    text: "Acabado satinado con reflejos metálicos. Para piezas de exhibición y coleccionables.",
    uses: ["Coleccionables", "Trofeos", "Regalos", "Adornos"],
    strength: 3,
    flex: 1,
    detail: 4,
    copPerCm2: 240,
  },
  {
    id: "tpu",
    name: "TPU flexible",
    tagline: "Se dobla y vuelve",
    text: "Material tipo goma. Para fundas, empaques, topes y piezas que deben absorber golpes.",
    uses: ["Fundas", "Empaques", "Topes", "Correas"],
    strength: 4,
    flex: 5,
    detail: 3,
    copPerCm2: 280,
  },
] as const;
export type MaterialId = (typeof MATERIALS)[number]["id"];
