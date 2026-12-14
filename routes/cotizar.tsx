import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Field, fieldErrors, inputClass } from "@/components/site/Field";
import { PRODUCTS, getProduct } from "@/lib/catalog";
import { createQuote } from "@/lib/orders.functions";
import { quoteSchema } from "@/lib/orders.schema";
import { whatsappLink } from "@/lib/site";

const CUSTOM_TYPES = [
  "Pieza a medida",
  "Repuesto o pieza funcional",
  "Regalo personalizado",
  "Figura o coleccionable",
  "Maqueta o prototipo",
  "Producción por cantidad",
  "Relieve o litofanía desde una foto",
  "Otra idea",
];
const MATERIALS = [
  "No sé, recomiéndenme",
  "PLA (uso general)",
  "PETG (resistente)",
  "TPU (flexible)",
  "Resina (alto detalle)",
];

export const Route = createFileRoute("/cotizar")({
  validateSearch: (search: Record<string, unknown>): { producto?: string; origen?: string } => ({
    ...(typeof search["producto"] === "string" ? { producto: search["producto"] } : {}),
    ...(typeof search["origen"] === "string" ? { origen: search["origen"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Cotizar impresión 3D · Urabá 3D" },
      {
        name: "description",
        content:
          "Cuéntanos qué producto o pieza necesitas y recibe tu cotización de impresión 3D por WhatsApp.",
      },
      { property: "og:title", content: "Cotizar impresión 3D · Urabá 3D" },
      { property: "og:description", content: "Pide tu cotización de impresión 3D en un minuto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuotePage,
});

function QuotePage() {
  const { producto, origen } = Route.useSearch();
  const preset = producto ? getProduct(producto) : undefined;
  const fromPhoto = origen === "foto";
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    city: "",
    projectType: preset
      ? `Producto: ${preset.name}`
      : fromPhoto
        ? "Relieve o litofanía desde una foto"
        : "",
    material: MATERIALS[0] ?? "",
    quantity: "1",
    size: "",
    description: fromPhoto ? "Vengo de Foto a 3D y quiero imprimir el relieve de mi foto. " : "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const send = useServerFn(createQuote);
  const mutation = useMutation({ mutationFn: send });

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    // A field's error goes away as soon as the person edits it.
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== key)));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = quoteSchema.safeParse({
      ...form,
      quantity: Number(form.quantity),
      source: fromPhoto ? "foto-a-3d" : preset ? "producto" : "cotizar",
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    try {
      const result = await mutation.mutateAsync({ data: parsed.data });
      if (result.ok) setSent(true);
      else setErrors({ form: result.error });
    } catch {
      setErrors({ form: "No pudimos enviar tu solicitud. Revisa tu conexión e intenta de nuevo." });
    }
  };

  if (sent) {
    const message = `Hola Urabá 3D, soy ${form.customerName}. Acabo de pedir una cotización: ${form.projectType} (cantidad: ${form.quantity}). ${form.description}`;
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <CheckCircle2 className="mx-auto size-16 animate-in zoom-in-50 text-lime-deep dark:text-lime" />
        <h1 className="display mt-6 text-6xl sm:text-7xl">¡Solicitud recibida!</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Guardamos tu cotización. Si quieres adelantar, escríbenos por WhatsApp y envíanos fotos o
          archivos de referencia.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={whatsappLink(message)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-lime px-7 py-4 font-semibold text-ink transition-transform hover:scale-[1.03]"
          >
            <MessageCircle className="size-4" /> Continuar por WhatsApp
          </a>
          <Link
            to="/productos"
            className="rounded-full border-2 border-foreground px-7 py-4 font-semibold"
          >
            Ver productos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">
      <div className="animate-rise">
        <p className="label-mono text-muted-foreground">Cotización sin compromiso</p>
        <h1 className="display mt-3 text-6xl sm:text-8xl">
          Cotiza tu <span className="marker">pieza</span>
        </h1>
        <p className="mt-5 max-w-md text-lg text-muted-foreground">
          Dinos cuál es el producto o la idea que tienes. Entre más detalles nos des, más precisa
          será la cotización.
        </p>
        <ol className="mt-8 space-y-4">
          {[
            "Llenas este formulario",
            "Revisamos tu idea y te escribimos por WhatsApp",
            "Aprobamos diseño, color y valor antes de imprimir",
          ].map((t, i) => (
            <li key={t} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-foreground font-mono text-sm text-background">
                {i + 1}
              </span>
              <span>{t}</span>
            </li>
          ))}
        </ol>
        <div
          className="hatch mt-10 hidden h-24 rounded-2xl text-foreground/15 lg:block"
          aria-hidden
        />
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="animate-rise space-y-5 rounded-3xl border bg-card p-6 [animation-delay:120ms] sm:p-8"
      >
        <Field label="¿Qué quieres cotizar?" htmlFor="projectType" error={errors["projectType"]}>
          <select
            id="projectType"
            className={inputClass}
            value={form.projectType}
            onChange={set("projectType")}
            aria-invalid={!!errors["projectType"]}
          >
            <option value="">Elige una opción</option>
            <optgroup label="Algo a medida">
              {CUSTOM_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </optgroup>
            <optgroup label="Un producto del catálogo">
              {PRODUCTS.map((p) => (
                <option key={p.slug} value={`Producto: ${p.name}`}>
                  {p.name}
                </option>
              ))}
            </optgroup>
          </select>
        </Field>

        <Field label="Cuéntanos tu idea" htmlFor="description" error={errors["description"]}>
          <textarea
            id="description"
            rows={4}
            className={`${inputClass} h-auto py-3`}
            placeholder="Ej: un soporte para mi control de 12 cm de ancho, en color negro…"
            value={form.description}
            onChange={set("description")}
            aria-invalid={!!errors["description"]}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Cantidad" htmlFor="quantity" error={errors["quantity"]}>
            <input
              id="quantity"
              type="number"
              min={1}
              inputMode="numeric"
              className={inputClass}
              value={form.quantity}
              onChange={set("quantity")}
              aria-invalid={!!errors["quantity"]}
            />
          </Field>
          <Field label="Tamaño" htmlFor="size" hint="opcional">
            <input
              id="size"
              className={inputClass}
              placeholder="Ej: 10 × 5 cm"
              value={form.size}
              onChange={set("size")}
            />
          </Field>
          <Field label="Material" htmlFor="material">
            <select
              id="material"
              className={inputClass}
              value={form.material}
              onChange={set("material")}
            >
              {MATERIALS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Tu nombre" htmlFor="customerName" error={errors["customerName"]}>
            <input
              id="customerName"
              autoComplete="name"
              className={inputClass}
              value={form.customerName}
              onChange={set("customerName")}
              aria-invalid={!!errors["customerName"]}
            />
          </Field>
          <Field label="WhatsApp" htmlFor="phone" error={errors["phone"]}>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="300 000 0000"
              className={inputClass}
              value={form.phone}
              onChange={set("phone")}
              aria-invalid={!!errors["phone"]}
            />
          </Field>
          <Field label="Correo" htmlFor="email" hint="opcional" error={errors["email"]}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={inputClass}
              value={form.email}
              onChange={set("email")}
              aria-invalid={!!errors["email"]}
            />
          </Field>
          <Field label="Ciudad" htmlFor="city" hint="opcional">
            <input
              id="city"
              autoComplete="address-level2"
              className={inputClass}
              value={form.city}
              onChange={set("city")}
            />
          </Field>
        </div>

        {errors["form"] ? (
          <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {errors["form"]}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary py-4 font-semibold text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-60"
        >
          <Send className="size-4" /> {mutation.isPending ? "Enviando…" : "Enviar solicitud"}
        </button>
      </form>
    </div>
  );
}
