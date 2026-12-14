import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, MessageCircle, ShieldCheck, Tag, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { CartLines, FreeShippingBar } from "@/components/site/CartDrawer";
import { Field, inputClass } from "@/components/site/Field";
import { GuaranteeList } from "@/components/site/Guarantees";
import { OrderDetailsButton } from "@/components/site/OrderDetails";
import { Price } from "@/components/site/Price";
import { createOrder } from "@/lib/orders.functions";
import { citiesOf, DEPARTMENTS } from "@/lib/colombia";
import {
  NO_DETAILS,
  ORDER_FIELDS,
  describeDetails,
  validateOrder,
  type OrderDetails,
} from "@/lib/orders.schema";
import { USD_RATE, formatPrice, isCoupon, normalizeCoupon, orderTotal } from "@/lib/pricing";
import { SITE, whatsappLink } from "@/lib/site";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/carrito")({
  head: () => ({
    meta: [
      { title: "Carrito y envío · Urabá 3D" },
      {
        name: "description",
        content:
          "Revisa tu carrito, completa tus datos de envío nacional y confirma tu pedido de impresión 3D.",
      },
      { property: "og:title", content: "Carrito y envío · Urabá 3D" },
      { property: "og:description", content: "Completa tus datos de envío y confirma tu pedido." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

type Done = {
  orderNumber: string;
  total: number;
  shipping: number;
  discount: number;
  summary: string;
  name: string;
  city: string;
};

function Steps({ step }: { step: 1 | 2 | 3 }) {
  return (
    <ol className="label-mono flex flex-wrap items-center gap-2">
      {["Carrito", "Tus datos", "Pago"].map((label, i) => (
        <li key={label} className="flex items-center gap-2">
          <span
            className={cn(
              "rounded-full border px-3 py-1.5",
              i + 1 <= step
                ? "border-foreground bg-foreground text-background"
                : "text-muted-foreground",
            )}
          >
            {i + 1}. {label}
          </span>
          {i < 2 ? <span className="h-px w-5 bg-border" /> : null}
        </li>
      ))}
    </ol>
  );
}

const EMPTY = {
  customerName: "",
  phone: "",
  phoneConfirm: "",
  department: "",
  city: "",
  address: "",
  email: "",
};
const REQUIRED = ORDER_FIELDS.filter(([key]) => key !== "coupon" && key !== "details");

function CellInput({
  id,
  value,
  onChange,
  invalid,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  invalid: boolean;
  placeholder: string;
}) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
      <span className="grid h-12 place-items-center rounded-lg border border-input bg-secondary px-3 font-mono text-sm text-muted-foreground">
        +57
      </span>
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete={id === "phone" ? "tel-national" : "off"}
        placeholder={placeholder}
        className={inputClass}
        value={value}
        onChange={onChange}
        aria-invalid={invalid}
      />
    </div>
  );
}

function CartPage() {
  const { lines, subtotal, count, currency, clear, hydrated } = useStore();
  const [form, setForm] = useState(EMPTY);
  const [privacy, setPrivacy] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [details, setDetails] = useState<OrderDetails>(NO_DETAILS);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Done | null>(null);
  const send = useServerFn(createOrder);
  const mutation = useMutation({ mutationFn: send });

  const clearError = (key: string) =>
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== key)));
  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    // Changing the department empties the city, because the list of cities changes.
    setForm((f) =>
      key === "department" ? { ...f, department: value, city: "" } : { ...f, [key]: value },
    );
    clearError(key);
  };

  const payload = {
    ...form,
    privacy,
    coupon: coupon || couponInput,
    currency,
    items: lines,
    details,
  };
  const check = validateOrder(payload);
  const pending = check.ok ? {} : check.errors;
  const ready = REQUIRED.filter(([key]) => !(key in pending)).length;
  const ok = (key: string) => !(key in pending);

  const cities = citiesOf(form.department);
  const located = form.department !== "" && form.city !== "";
  const { discount, shipping, total } = orderTotal(subtotal, form.department, form.city, coupon);

  const applyCoupon = () => {
    if (!isCoupon(couponInput)) {
      setErrors((prev) => ({
        ...prev,
        coupon: couponInput.trim() ? "Ese cupón no existe" : "Escribe tu código",
      }));
      return;
    }
    setCoupon(normalizeCoupon(couponInput));
    setCouponInput("");
    clearError("coupon");
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!check.ok) {
      setErrors(check.errors);
      const first = ORDER_FIELDS.find(([key]) => key in check.errors);
      if (first) document.getElementById(first[0])?.focus();
      return;
    }
    setErrors({});
    try {
      const result = await mutation.mutateAsync({ data: check.data });
      if (!result.ok) {
        setErrors({ form: result.error });
        return;
      }
      const summary = [
        ...result.items.map((i) => `• ${i.qty} × ${i.name} (${i.color})`),
        ...describeDetails(details).map((t) => `• ${t}`),
      ].join("\n");
      setDone({
        orderNumber: result.orderNumber,
        total: result.total,
        shipping: result.shipping,
        discount: result.discount,
        summary,
        name: check.data.customerName,
        city: `${check.data.city}, ${check.data.department}`,
      });
      clear();
      window.scrollTo({ top: 0 });
    } catch {
      setErrors({ form: "No pudimos guardar tu pedido. Revisa tu conexión e intenta de nuevo." });
    }
  };

  if (done) {
    const message = `Hola Urabá 3D, soy ${done.name}. Hice el pedido ${done.orderNumber}:\n${done.summary}\nEnvío a ${done.city}.\nTotal: ${formatPrice(done.total, "COP")}\nVoy a pagar por Nequi y les envío la captura del pago.`;
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center">
        <div className="flex justify-center">
          <Steps step={3} />
        </div>
        <CheckCircle2 className="mx-auto mt-10 size-16 animate-in zoom-in-50 text-lime-deep dark:text-lime" />
        <h1 className="display mt-6 text-6xl sm:text-7xl">¡Pedido guardado!</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Tu número de pedido es{" "}
          <strong className="font-mono text-foreground">{done.orderNumber}</strong>. Solo falta el
          pago por Nequi.
        </p>
        <div className="mx-auto mt-8 max-w-sm rounded-2xl border bg-card p-5 text-left">
          <pre className="whitespace-pre-wrap font-sans text-sm text-muted-foreground">
            {done.summary}
          </pre>
          {done.discount > 0 ? (
            <div className="mt-4 flex justify-between border-t pt-4 text-sm">
              <span>Cupón</span>
              <span className="font-mono">−{formatPrice(done.discount, currency)}</span>
            </div>
          ) : null}
          <div
            className={cn(
              "flex justify-between text-sm",
              done.discount > 0 ? "mt-2" : "mt-4 border-t pt-4",
            )}
          >
            <span>Envío</span>
            <span className="font-mono">
              {done.shipping === 0 ? "Gratis" : formatPrice(done.shipping, currency)}
            </span>
          </div>
          <div className="mt-2 flex justify-between font-semibold">
            <span>Total a pagar</span>
            <span className="font-mono">{formatPrice(done.total, "COP")}</span>
          </div>
        </div>
        <ol className="mx-auto mt-8 max-w-sm space-y-3 text-left text-sm">
          {[
            SITE.nequiNumber
              ? `Envía ${formatPrice(done.total, "COP")} por Nequi al ${SITE.nequiNumber}.`
              : "Escríbenos por WhatsApp y te enviamos los datos de Nequi para el pago.",
            "Toma una captura del pago.",
            "Envíanos la captura por WhatsApp y empezamos a imprimir tu pedido.",
          ].map((text, i) => (
            <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
              <span className="grid size-7 place-items-center rounded-full bg-lime font-mono text-xs font-semibold text-ink">
                {i + 1}
              </span>
              <span className="pt-1">{text}</span>
            </li>
          ))}
        </ol>
        <a
          href={whatsappLink(message)}
          target="_blank"
          rel="noreferrer"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-lime px-8 py-4 font-semibold text-ink shadow-lift transition-transform hover:scale-[1.03]"
        >
          <MessageCircle className="size-5" />{" "}
          {SITE.nequiNumber ? "Enviar captura por WhatsApp" : "Pedir datos de Nequi por WhatsApp"}
        </a>
        <p className="mt-4">
          <Link
            to="/productos"
            className="text-sm text-muted-foreground underline underline-offset-4"
          >
            Seguir viendo productos
          </Link>
        </p>
      </div>
    );
  }

  if (hydrated && count === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="hatch mx-auto size-24 rounded-full text-foreground/25" />
        <h1 className="display mt-8 text-6xl">Tu carrito está vacío</h1>
        <p className="mt-4 text-muted-foreground">
          Agrega una pieza del catálogo o pide una cotización a medida.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/productos"
            className="rounded-full bg-primary px-7 py-4 font-semibold text-primary-foreground"
          >
            Ver productos
          </Link>
          <Link
            to="/cotizar"
            className="rounded-full border-2 border-foreground px-7 py-4 font-semibold"
          >
            Cotizar una pieza
          </Link>
        </div>
      </div>
    );
  }

  // The city is not named while the department is missing: it cannot be chosen yet.
  const missing = ORDER_FIELDS.filter(
    ([key]) => key in errors && !(key === "city" && "department" in errors),
  ).map(([, word]) => word);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Steps step={2} />
      <h1 className="display mt-6 text-6xl sm:text-7xl">Tu carrito</h1>

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]"
      >
        <section className="rounded-3xl border bg-card p-6 sm:p-8">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
            <h2 className="font-display text-3xl font-black uppercase">Tus datos para el envío</h2>
            <p className="label-mono text-muted-foreground" data-testid="progreso">
              {ready} de {REQUIRED.length} listos
            </p>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/10">
            <div
              className="h-full rounded-full bg-lime-deep transition-[width] duration-500 dark:bg-lime"
              style={{ width: `${(ready / REQUIRED.length) * 100}%` }}
            />
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field
              label="Nombre y apellido"
              htmlFor="customerName"
              error={errors["customerName"]}
              ok={ok("customerName")}
              className="sm:col-span-2"
            >
              <input
                id="customerName"
                autoComplete="name"
                placeholder="Ej: María Gómez"
                className={inputClass}
                value={form.customerName}
                onChange={set("customerName")}
                aria-invalid={!!errors["customerName"]}
              />
            </Field>
            <Field
              label="Celular o WhatsApp"
              htmlFor="phone"
              error={errors["phone"]}
              ok={ok("phone")}
            >
              <CellInput
                id="phone"
                value={form.phone}
                onChange={set("phone")}
                invalid={!!errors["phone"]}
                placeholder="300 123 4567"
              />
            </Field>
            <Field
              label="Confirma tu celular"
              htmlFor="phoneConfirm"
              error={errors["phoneConfirm"]}
              ok={ok("phone") && ok("phoneConfirm")}
            >
              <CellInput
                id="phoneConfirm"
                value={form.phoneConfirm}
                onChange={set("phoneConfirm")}
                invalid={!!errors["phoneConfirm"]}
                placeholder="Escríbelo otra vez"
              />
            </Field>
            <Field
              label="Departamento"
              htmlFor="department"
              error={errors["department"]}
              ok={ok("department")}
            >
              <select
                id="department"
                autoComplete="address-level1"
                className={inputClass}
                value={form.department}
                onChange={set("department")}
                aria-invalid={!!errors["department"]}
              >
                <option value="">Selecciona el departamento</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
            <Field
              label="Ciudad o municipio"
              htmlFor="city"
              error={errors["city"]}
              ok={ok("department") && ok("city")}
            >
              <select
                id="city"
                autoComplete="address-level2"
                disabled={cities.length === 0}
                className={cn(inputClass, "disabled:opacity-60")}
                value={form.city}
                onChange={set("city")}
                aria-invalid={!!errors["city"]}
              >
                <option value="">
                  {cities.length === 0
                    ? "Primero elige el departamento"
                    : "Selecciona la ciudad o municipio"}
                </option>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field
              label="Dirección de entrega"
              htmlFor="address"
              error={errors["address"]}
              ok={ok("address")}
              className="sm:col-span-2"
            >
              <input
                id="address"
                autoComplete="street-address"
                placeholder="Ej: Calle 10 # 5-20, barrio Centro, apto 301"
                className={inputClass}
                value={form.address}
                onChange={set("address")}
                aria-invalid={!!errors["address"]}
              />
              <p className="mt-1.5 text-sm text-muted-foreground">
                Incluye calle o carrera, número y barrio.
              </p>
            </Field>
            <Field
              label="Correo"
              htmlFor="email"
              hint="para tu recibo"
              error={errors["email"]}
              ok={ok("email")}
              className="sm:col-span-2"
            >
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="tucorreo@ejemplo.com"
                className={inputClass}
                value={form.email}
                onChange={set("email")}
                aria-invalid={!!errors["email"]}
              />
            </Field>
          </div>

          <div
            className={cn(
              "mt-6 rounded-xl border p-4",
              errors["privacy"] ? "border-destructive" : "",
            )}
          >
            <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
              <input
                id="privacy"
                type="checkbox"
                className="size-5 cursor-pointer accent-lime"
                checked={privacy}
                onChange={(e) => {
                  setPrivacy(e.target.checked);
                  clearError("privacy");
                }}
                aria-invalid={!!errors["privacy"]}
              />
              <span className="text-sm font-semibold">Acepto las políticas de privacidad</span>
              <Link
                to="/privacidad"
                target="_blank"
                className="text-sm underline underline-offset-4"
              >
                Leer
              </Link>
            </label>
          </div>
        </section>

        <aside className="h-fit rounded-3xl border bg-card p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-3xl font-black uppercase">Tu pedido</h2>
          <div className="mt-4">
            <FreeShippingBar />
          </div>
          <CartLines />
          <OrderDetailsButton
            value={details}
            onChange={setDetails}
            invalid={"details" in pending}
          />

          <div className="border-t pt-4">
            {coupon ? (
              <p className="grid animate-pop grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-lg bg-lime/15 px-3 py-2.5 text-sm">
                <Tag className="size-4" />
                <span>
                  Cupón <strong className="font-mono">{coupon}</strong> aplicado
                </span>
                <button
                  type="button"
                  aria-label="Quitar cupón"
                  onClick={() => setCoupon("")}
                  className="cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </p>
            ) : (
              <Field label="Cupón" htmlFor="coupon" hint="opcional" error={errors["coupon"]}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <input
                    id="coupon"
                    placeholder="Escribe tu código"
                    className={cn(inputClass, "uppercase placeholder:normal-case")}
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value);
                      clearError("coupon");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applyCoupon();
                      }
                    }}
                    aria-invalid={!!errors["coupon"]}
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="h-12 cursor-pointer rounded-lg border px-4 text-sm font-semibold hover:bg-accent hover:text-accent-foreground"
                  >
                    Aplicar
                  </button>
                </div>
              </Field>
            )}
          </div>

          <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-mono">
                <Price cop={subtotal} />
              </dd>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Cupón</dt>
                <dd className="font-mono" data-testid="descuento">
                  −{formatPrice(discount, currency)}
                </dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Envío</dt>
              <dd className="font-mono" data-testid="envio">
                {!located
                  ? "Elige tu ciudad"
                  : shipping === 0
                    ? "Gratis"
                    : formatPrice(shipping, currency)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="font-mono text-2xl" data-testid="total">
                <Price cop={located ? total : subtotal - discount} />
              </dd>
            </div>
          </dl>
          {currency === "USD" ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Valor de referencia con tasa de {formatPrice(USD_RATE, "COP")} por dólar. El cobro se
              hace en pesos: {formatPrice(located ? total : subtotal - discount, "COP")}.
            </p>
          ) : null}

          {errors["form"] ? (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              {errors["form"]}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={mutation.isPending || !hydrated}
            className="mt-5 w-full cursor-pointer rounded-full bg-primary py-4 font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
          >
            {mutation.isPending ? "Guardando pedido…" : "Pagar"}
          </button>
          {missing.length > 0 ? (
            <p role="alert" data-testid="revisa" className="mt-3 text-sm text-destructive">
              Revisa: {missing.join(", ")}.
            </p>
          ) : null}
          <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
            {privacy ? "" : "Para pagar debes aceptar las políticas de privacidad. "}
            Pagas por Nequi y nos envías la captura del pago por WhatsApp.
          </p>
          <GuaranteeList className="mt-5" />
        </aside>
      </form>
    </div>
  );
}
