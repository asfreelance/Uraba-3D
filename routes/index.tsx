import { ClientOnly, Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Camera,
  MessageCircle,
  PackageCheck,
  PenTool,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Suspense, lazy } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Estimator } from "@/components/site/Estimator";
import { GuaranteeGrid } from "@/components/site/Guarantees";
import { CountUp } from "@/components/site/Interactions";
import { Logo } from "@/components/site/Logo";
import { Price } from "@/components/site/Price";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { RatingLine, ReviewsMarquee } from "@/components/site/Reviews";
import { AudienceGrid, MaterialsExplorer, WorkGallery } from "@/components/site/Showcase";
import { CATEGORIES, FILAMENTS, PRODUCTS } from "@/lib/catalog";
import { DEPARTMENTS } from "@/lib/colombia";
import { FREE_SHIPPING_FROM } from "@/lib/pricing";
import { SITE, whatsappLink } from "@/lib/site";
import { useStore } from "@/lib/store";

const PrinterScene = lazy(() => import("@/components/three/PrinterScene"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Urabá 3D · Impresión 3D a medida y productos listos" },
      {
        name: "description",
        content:
          "Estudio de impresión 3D en Urabá: productos listos, piezas a medida, foto a 3D y cotización rápida. Envíos a toda Colombia.",
      },
      { property: "og:title", content: "Urabá 3D · Impresión 3D a medida y productos listos" },
      {
        property: "og:description",
        content:
          "Lo imaginas, lo imprimimos capa por capa. Compra, cotiza o convierte tu foto en 3D.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function SceneFallback() {
  return (
    <div className="grid h-full place-items-center p-10">
      <Logo className="w-3/4 animate-layer text-foreground" />
    </div>
  );
}

function Hero() {
  const { theme } = useStore();
  return (
    <section className="relative overflow-hidden border-b">
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pb-12 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:pb-20 lg:pt-16">
        <div>
          <p className="label-mono inline-flex animate-rise items-center gap-2 rounded-full border bg-background px-3 py-1.5">
            <span className="size-1.5 rounded-full bg-lime-deep dark:bg-lime" /> Estudio de
            impresión 3D · Urabá
          </p>
          <h1 className="display mt-6 whitespace-nowrap text-[clamp(2.7rem,6.3vw,5.6rem)] leading-[0.95]">
            <span className="block animate-rise [animation-delay:80ms]">Lo imaginas.</span>
            <span className="block animate-rise [animation-delay:200ms]">Lo imprimimos</span>
            <span className="block animate-rise [animation-delay:320ms]">
              <span className="marker">capa por capa.</span>
            </span>
          </h1>
          <p className="mt-6 max-w-md animate-rise text-lg text-muted-foreground [animation-delay:440ms]">
            Productos listos para llevar y piezas hechas a tu medida. Elige del catálogo, cotiza tu
            idea o sube una foto y mírala en 3D.
          </p>
          <div className="mt-8 flex animate-rise flex-wrap gap-3 [animation-delay:560ms]">
            <Link
              to="/productos"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
            >
              Ver productos{" "}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/cotizar"
              className="inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-background px-7 py-4 font-semibold transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Cotizar mi idea
            </Link>
          </div>
          <a
            href="#resenas"
            className="mt-5 inline-flex animate-rise items-center gap-2 text-sm text-muted-foreground [animation-delay:620ms] hover:text-foreground"
          >
            <RatingLine /> reseñas de clientes
          </a>
          <dl className="mt-10 grid max-w-md animate-rise grid-cols-3 gap-4 border-t pt-5 [animation-delay:680ms]">
            {[
              ["Desde", <Price key="p" cop={9000} />],
              ["Capa", "0,2 mm"],
              ["Envíos", "Nacionales"],
            ].map(([k, v], i) => (
              <div key={i}>
                <dt className="label-mono text-muted-foreground">{k}</dt>
                <dd className="mt-1 font-mono text-sm font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative animate-rise [animation-delay:300ms]">
          <div
            className="hatch absolute -right-3 -top-3 size-24 rounded-xl text-lime-deep/60 dark:text-lime/50"
            aria-hidden
          />
          <div className="relative h-[380px] overflow-hidden rounded-2xl border bg-card/70 shadow-lift backdrop-blur-sm sm:h-[480px] lg:h-[560px]">
            <span className="label-mono absolute left-4 top-4 z-10 rounded-full bg-foreground px-2.5 py-1 text-background">
              En vivo · U3D-01
            </span>
            <ClientOnly fallback={<SceneFallback />}>
              <Suspense fallback={<SceneFallback />}>
                <PrinterScene dark={theme === "dark"} />
              </Suspense>
            </ClientOnly>
          </div>
        </div>
      </div>
    </section>
  );
}

const PATHS = [
  {
    icon: PackageCheck,
    step: "A",
    title: "Compra algo listo",
    text: "Piezas diseñadas y probadas por nosotros. Eliges color y te llega a casa.",
    to: "/productos",
    cta: "Ir al catálogo",
  },
  {
    icon: Camera,
    step: "B",
    title: "Sube una foto",
    text: "Convierte una imagen en un relieve 3D que puedes girar antes de pedirlo.",
    to: "/foto-a-3d",
    cta: "Probar Foto a 3D",
  },
  {
    icon: PenTool,
    step: "C",
    title: "Cotiza a tu medida",
    text: "Repuestos, regalos, maquetas o prototipos. Cuéntanos y te respondemos por WhatsApp.",
    to: "/cotizar",
    cta: "Pedir cotización",
  },
] as const;

const STEPS = [
  {
    n: "01",
    title: "Elige o cuéntanos",
    text: "Agrega productos al carrito o describe la pieza que necesitas.",
  },
  {
    n: "02",
    title: "Confirmamos contigo",
    text: "Revisamos colores, medidas y valor final por WhatsApp.",
  },
  {
    n: "03",
    title: "Imprimimos",
    text: "Tu pieza se fabrica capa por capa y pasa por revisión de acabado.",
  },
  {
    n: "04",
    title: "Te llega",
    text: "Despachamos a cualquier ciudad de Colombia con tus datos de envío.",
  },
];

const FAQ = [
  {
    q: "¿Hacen envíos a todo el país?",
    a: "Sí. Despachamos a cualquier ciudad o municipio de Colombia. El costo del envío se calcula en el carrito según tu ubicación.",
  },
  {
    q: "¿Cómo pago mi pedido?",
    a: "Pagas por Nequi. Al finalizar el carrito guardamos tu pedido y nos envías la captura del pago por WhatsApp para empezar a imprimir.",
  },
  {
    q: "¿Qué pasa si mi pieza llega con un defecto?",
    a: `Tienes ${SITE.warrantyDays} días de garantía por defectos de impresión. Envíanos una foto por WhatsApp y la volvemos a imprimir sin costo.`,
  },
  {
    q: "¿Puedo pedir algo que no está en el catálogo?",
    a: "Claro. Usa el formulario de cotización, cuéntanos qué necesitas y te respondemos con el valor y las opciones.",
  },
  {
    q: "¿Los precios en dólares son exactos?",
    a: "El precio oficial es en pesos colombianos. El valor en dólares es una referencia calculada con una tasa fija.",
  },
];

function Home() {
  const featured = PRODUCTS.filter((p) => p.featured);
  return (
    <>
      <Hero />

      {/* Trust strip */}
      <section className="border-b bg-bone text-ink">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-5 px-4 py-7 lg:grid-cols-4">
          {[
            [Truck, "Envíos nacionales", "A cualquier ciudad de Colombia"],
            [PenTool, "Diseño a medida", "Hacemos realidad tu idea"],
            [ShieldCheck, `Garantía de ${SITE.warrantyDays} días`, "Reimpresión si hay defectos"],
            [MessageCircle, "Asesoría directa", "Te atendemos por WhatsApp"],
          ].map(([Icon, title, text], i) => {
            const I = Icon as typeof Truck;
            return (
              <Reveal key={i} delay={i * 0.07}>
                <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-ink text-lime">
                    <I className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight">{title as string}</p>
                    <p className="text-sm text-ink/65">{text as string}</p>
                  </div>
                </li>
              </Reveal>
            );
          })}
        </ul>
      </section>

      {/* Three ways in */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <Reveal>
          <p className="label-mono text-muted-foreground">Empieza por donde quieras</p>
          <h2 className="display mt-3 text-5xl sm:text-7xl">Tres formas de pedir</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PATHS.map((p, i) => (
            <Reveal key={p.to} delay={i * 0.1}>
              <Link
                to={p.to}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card/70 p-7 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-lime hover:shadow-lift"
              >
                <span className="display absolute -right-2 -top-6 text-[9rem] text-foreground/[0.06] transition-colors group-hover:text-lime/60">
                  {p.step}
                </span>
                <span className="grid size-12 place-items-center rounded-xl bg-foreground text-background">
                  <p.icon className="size-5" />
                </span>
                <h3 className="mt-8 font-display text-4xl font-black uppercase leading-none">
                  {p.title}
                </h3>
                <p className="mt-3 text-muted-foreground">{p.text}</p>
                <span className="mt-8 inline-flex items-center gap-2 font-semibold">
                  {p.cta}{" "}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1.5" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="bg-bone text-ink">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <Reveal className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
            <div>
              <p className="label-mono text-ink/60">Recién salidos de la impresora</p>
              <h2 className="display mt-3 text-5xl sm:text-7xl">Los más pedidos</h2>
            </div>
            <Link
              to="/productos"
              className="hidden items-center gap-2 font-semibold underline-offset-4 hover:underline sm:inline-flex"
            >
              Ver todo <ArrowRight className="size-4" />
            </Link>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.08}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Link
                key={c.id}
                to="/productos"
                search={{ cat: c.id }}
                className="rounded-full border border-ink/25 px-4 py-2 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-lime"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Price estimator */}
      <section id="calculadora" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-20">
        <Reveal>
          <p className="label-mono text-muted-foreground">Calculadora rápida</p>
          <h2 className="display mt-3 text-5xl sm:text-7xl">¿Cuánto cuesta tu idea?</h2>
        </Reveal>
        <Reveal className="mt-10">
          <Estimator />
        </Reveal>
      </section>

      {/* Reviews */}
      <section id="resenas" className="scroll-mt-24 py-20">
        <Reveal className="mx-auto grid max-w-7xl grid-cols-1 items-end gap-4 px-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="label-mono text-muted-foreground">Reseñas</p>
            <h2 className="display mt-3 text-5xl sm:text-7xl">Lo que dicen de sus piezas</h2>
          </div>
          <RatingLine className="text-lg" />
        </Reveal>
        <div className="mt-10">
          <ReviewsMarquee />
        </div>
      </section>

      {/* Numbers */}
      <section className="bg-lime text-ink">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 px-4 py-12 lg:grid-cols-4">
          {[
            [PRODUCTS.length, "productos listos para pedir"],
            [FILAMENTS.length, "colores de filamento"],
            [DEPARTMENTS.length, "departamentos con envío"],
            [SITE.warrantyDays, "días de garantía"],
          ].map(([n, label]) => (
            <div key={label as string}>
              <dd className="display text-7xl sm:text-8xl">
                <CountUp to={n as number} />
              </dd>
              <dt className="mt-1 text-sm font-medium text-ink/75">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Materials */}
      <section id="materiales" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-20">
        <Reveal>
          <p className="label-mono text-muted-foreground">Materiales y colores</p>
          <h2 className="display mt-3 text-5xl sm:text-7xl">Elige de qué está hecha</h2>
        </Reveal>
        <Reveal className="mt-10">
          <MaterialsExplorer />
        </Reveal>
      </section>

      {/* Guarantees */}
      <section className="mx-auto max-w-7xl px-4 pt-20">
        <Reveal className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="label-mono text-muted-foreground">Compra tranquilo</p>
            <h2 className="display mt-3 text-5xl sm:text-7xl">Nuestras garantías</h2>
          </div>
          <Link
            to="/garantia"
            className="inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline"
          >
            Cómo funciona <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        <div className="mt-10">
          <GuaranteeGrid />
        </div>
      </section>

      {/* Gallery */}
      <section id="trabajos" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-20">
        <Reveal>
          <p className="label-mono text-muted-foreground">De la idea a la pieza · toca una foto</p>
          <h2 className="display mt-3 text-5xl sm:text-7xl">Trabajos que ya salieron</h2>
        </Reveal>
        <div className="mt-10">
          <WorkGallery />
        </div>
      </section>

      {/* Audiences */}
      <section className="mt-20 bg-bone text-ink">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <Reveal>
            <p className="label-mono text-ink/60">Para quién imprimimos</p>
            <h2 className="display mt-3 text-5xl sm:text-7xl">Hay una pieza para ti</h2>
          </Reveal>
          <div className="mt-10">
            <AudienceGrid />
          </div>
        </div>
      </section>

      {/* Photo to 3D teaser */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <Reveal>
          <div className="relative grid overflow-hidden rounded-3xl border border-lime/30 bg-ink text-bone md:grid-cols-2">
            <div className="p-8 sm:p-12">
              <p className="label-mono text-lime">Nuevo · Foto a 3D</p>
              <h2 className="display mt-4 text-5xl sm:text-7xl">Tu foto, en relieve</h2>
              <p className="mt-5 max-w-md text-bone/70">
                Sube una imagen y en segundos verás una maqueta 3D que puedes girar, ajustar y
                enviar a cotizar. La foto no sale de tu dispositivo.
              </p>
              <Link
                to="/foto-a-3d"
                className="group mt-8 inline-flex items-center gap-2 rounded-full bg-lime px-7 py-4 font-semibold text-ink transition-transform hover:scale-[1.03]"
              >
                Probar ahora{" "}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <div className="relative min-h-64 overflow-hidden">
              <div className="hatch absolute inset-0 text-lime/25" aria-hidden />
              <div className="absolute inset-0 grid place-items-center">
                <div className="animate-floaty rounded-2xl bg-bone p-6 text-ink shadow-lift [transform:perspective(900px)_rotateY(-18deg)_rotateX(8deg)]">
                  <Logo className="w-56 sm:w-72" />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Process */}
      <section className="mx-auto max-w-7xl px-4 pb-20">
        <Reveal>
          <p className="label-mono text-muted-foreground">Cómo funciona</p>
          <h2 className="display mt-3 text-5xl sm:text-7xl">De la idea a tus manos</h2>
        </Reveal>
        <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.08} className="h-full">
              <li className="group h-full bg-card/80 p-7 backdrop-blur-sm transition-colors hover:bg-lime hover:text-ink">
                <span className="font-mono text-sm text-muted-foreground group-hover:text-ink/70">
                  {s.n}
                </span>
                <h3 className="mt-6 font-display text-3xl font-black uppercase leading-none">
                  {s.title}
                </h3>
                <p className="mt-3 text-sm text-muted-foreground group-hover:text-ink/80">
                  {s.text}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* FAQ + final CTA */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Reveal>
          <p className="label-mono text-muted-foreground">Preguntas frecuentes</p>
          <h2 className="display mt-3 text-5xl sm:text-6xl">Antes de pedir</h2>
          <Accordion type="single" collapsible className="mt-6">
            {FAQ.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left text-base font-semibold">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="relative h-full overflow-hidden rounded-3xl bg-lime p-8 text-ink sm:p-12">
            <div
              className="hatch absolute -bottom-10 -right-10 size-56 rounded-full text-ink/15"
              aria-hidden
            />
            <h2 className="display text-5xl sm:text-7xl">¿Tienes una idea?</h2>
            <p className="mt-4 max-w-sm text-ink/80">
              Cuéntanos qué necesitas y te respondemos con el valor. Pedidos desde{" "}
              <Price cop={FREE_SHIPPING_FROM} className="font-semibold" /> llevan envío gratis.
            </p>
            <div className="relative mt-8 flex flex-wrap gap-3">
              <Link
                to="/cotizar"
                className="rounded-full bg-ink px-7 py-4 font-semibold text-bone transition-transform hover:scale-[1.03]"
              >
                Cotizar ahora
              </Link>
              <a
                href={whatsappLink("Hola Urabá 3D, tengo una idea para imprimir.")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-7 py-4 font-semibold transition-colors hover:bg-ink hover:text-bone"
              >
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
