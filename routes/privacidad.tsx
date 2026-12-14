import { createFileRoute } from "@tanstack/react-router";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/privacidad")({
  head: () => ({
    meta: [
      { title: "Políticas de privacidad · Urabá 3D" },
      {
        name: "description",
        content:
          "Qué datos pedimos al hacer un pedido en Urabá 3D, para qué los usamos y cómo puedes pedir que los corrijamos o eliminemos.",
      },
      { property: "og:title", content: "Políticas de privacidad · Urabá 3D" },
      {
        property: "og:description",
        content: "Cómo cuidamos los datos que nos das al comprar o cotizar.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

const SECTIONS = [
  {
    title: "Qué datos pedimos",
    text: "Nombre y apellido, celular o WhatsApp, correo, departamento, ciudad y dirección de entrega. En las cotizaciones, también la descripción de la pieza que necesitas.",
  },
  {
    title: "Para qué los usamos",
    text: "Para preparar y despachar tu pedido, enviarte el recibo, confirmar el pago y responder tus preguntas o solicitudes de garantía.",
  },
  {
    title: "Con quién los compartimos",
    text: "Solo con la transportadora que entrega tu pedido, y únicamente los datos necesarios para la entrega. No vendemos ni cedemos tus datos a terceros.",
  },
  {
    title: "Tus fotos",
    text: "Las imágenes que subes en Foto a 3D se procesan en tu dispositivo y no se guardan en nuestros servidores. Las fotos que nos envías por WhatsApp se usan solo para fabricar tu pieza.",
  },
  {
    title: "Tus derechos",
    text: `Puedes pedir en cualquier momento conocer, actualizar, corregir o eliminar tus datos, según la Ley 1581 de 2012. Escríbenos por WhatsApp al ${SITE.whatsappDisplay}.`,
  },
];

function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="label-mono text-muted-foreground">{SITE.fullName}</p>
      <h1 className="display mt-3 text-6xl sm:text-7xl">Políticas de privacidad</h1>
      <p className="mt-5 text-lg text-muted-foreground">
        Al hacer un pedido o pedir una cotización nos das algunos datos personales. Aquí te contamos
        cuáles y qué hacemos con ellos.
      </p>
      <div className="mt-10 space-y-4">
        {SECTIONS.map((s) => (
          <section key={s.title} className="rounded-2xl border bg-card/80 p-6 backdrop-blur-sm">
            <h2 className="font-display text-2xl font-black uppercase">{s.title}</h2>
            <p className="mt-2 text-muted-foreground">{s.text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
