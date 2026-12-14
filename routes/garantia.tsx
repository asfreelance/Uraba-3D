import { Link, createFileRoute } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { GuaranteeGrid } from "@/components/site/Guarantees";
import { SITE, whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/garantia")({
  head: () => ({
    meta: [
      { title: "Garantías · Urabá 3D" },
      {
        name: "description",
        content:
          "Garantía por defectos de impresión, reposición si tu pieza llega dañada y aprobación del diseño antes de imprimir.",
      },
      { property: "og:title", content: "Garantías · Urabá 3D" },
      { property: "og:description", content: "Así respondemos por cada pieza que imprimimos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GuaranteePage,
});

const STEPS = [
  "Escríbenos por WhatsApp con tu número de pedido.",
  "Envíanos una foto o un video corto donde se vea el problema.",
  "Te confirmamos la reposición y volvemos a imprimir tu pieza.",
];

function GuaranteePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14">
      <p className="label-mono text-muted-foreground">Compra tranquilo</p>
      <h1 className="display mt-3 text-6xl sm:text-8xl">Garantías</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
        Cada pieza se revisa antes de salir. Si algo no queda bien, respondemos durante{" "}
        {SITE.warrantyDays} días desde que la recibes.
      </p>

      <div className="mt-10">
        <GuaranteeGrid />
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border bg-card/80 p-6 backdrop-blur-sm sm:p-8">
          <h2 className="font-display text-3xl font-black uppercase">Cómo pedir la garantía</h2>
          <ol className="mt-5 space-y-4">
            {STEPS.map((text, i) => (
              <li key={text} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
                <span className="grid size-8 place-items-center rounded-full bg-lime font-mono text-sm font-semibold text-ink">
                  {i + 1}
                </span>
                <span className="pt-1">{text}</span>
              </li>
            ))}
          </ol>
          <a
            href={whatsappLink("Hola Urabá 3D, quiero usar la garantía de mi pedido.")}
            target="_blank"
            rel="noreferrer"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3.5 font-semibold text-ink transition-transform hover:scale-[1.03]"
          >
            <MessageCircle className="size-4" /> Pedir garantía por WhatsApp
          </a>
        </section>

        <section className="rounded-3xl border bg-card/80 p-6 backdrop-blur-sm sm:p-8">
          <h2 className="font-display text-3xl font-black uppercase">Qué cubre y qué no</h2>
          <ul className="mt-5 list-disc space-y-2.5 pl-5 text-muted-foreground">
            <li>
              Cubre defectos de impresión: capas separadas, piezas incompletas o medidas distintas a
              las acordadas.
            </li>
            <li>Cubre daños ocurridos durante el envío, si nos avisas al recibir el paquete.</li>
            <li>No cubre golpes, caídas, calor excesivo o un uso distinto al de la pieza.</li>
            <li>
              En piezas personalizadas, no cubre cambios de diseño después de que lo aprobaste.
            </li>
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            ¿Tienes otra duda?{" "}
            <Link
              to="/cotizar"
              className="font-semibold text-foreground underline underline-offset-4"
            >
              Escríbenos
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
