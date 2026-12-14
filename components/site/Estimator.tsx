import { Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { MATERIALS, type MaterialId } from "@/lib/catalog";
import { ESTIMATE, FINISHES, estimatePrice, formatPrice, type FinishId } from "@/lib/pricing";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Price } from "./Price";

const chip =
  "cursor-pointer rounded-xl border px-4 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-lime";
const chipOn = "border-lime bg-lime text-ink";

/** Interactive price guide: the visitor picks size, material, finish and quantity. */
export function Estimator() {
  const [sizeCm, setSizeCm] = useState(10);
  const [materialId, setMaterialId] = useState<MaterialId>("pla");
  const [finishId, setFinishId] = useState<FinishId>("estandar");
  const [qty, setQty] = useState(1);

  const material = MATERIALS.find((m) => m.id === materialId) ?? MATERIALS[0];
  const finish = FINISHES.find((f) => f.id === finishId) ?? FINISHES[1];
  const result = estimatePrice({ sizeCm, copPerCm2: material.copPerCm2, finishId, qty });
  const scale = sizeCm / ESTIMATE.maxCm;

  const message = `Hola Urabá 3D, usé la calculadora: pieza de ${sizeCm} cm en ${material.name}, acabado ${finish.name.toLowerCase()}, ${qty} ${qty === 1 ? "unidad" : "unidades"}. Me salió entre ${formatPrice(result.low, "COP")} y ${formatPrice(result.high, "COP")}. ¿Me confirman el valor?`;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="rounded-3xl border bg-card/80 p-6 backdrop-blur-sm sm:p-8">
        <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_9rem]">
          <div>
            <label htmlFor="calc-size" className="label-mono text-muted-foreground">
              Lado más largo
            </label>
            <p className="mt-1 font-display text-6xl font-black leading-none">
              <span data-testid="calc-size-value">{sizeCm}</span>{" "}
              <span className="text-3xl text-muted-foreground">cm</span>
            </p>
            <input
              id="calc-size"
              type="range"
              min={ESTIMATE.minCm}
              max={ESTIMATE.maxCm}
              step={1}
              value={sizeCm}
              onChange={(e) => setSizeCm(Number(e.target.value))}
              className="mt-5 h-2 w-full cursor-pointer accent-lime"
            />
            <div className="mt-1 grid grid-cols-2 font-mono text-xs text-muted-foreground">
              <span>{ESTIMATE.minCm} cm · llavero</span>
              <span className="text-right">{ESTIMATE.maxCm} cm · figura grande</span>
            </div>
          </div>
          <div
            className="grid-paper relative hidden aspect-square place-items-end rounded-2xl border p-3 sm:grid"
            aria-hidden
          >
            <div
              className="hatch rounded-md border-2 border-lime bg-lime/15 text-lime/60 transition-all duration-300 ease-out"
              style={{
                width: `${Math.max(12, scale * 100)}%`,
                height: `${Math.max(12, scale * 100)}%`,
              }}
            />
          </div>
        </div>

        <fieldset className="mt-8">
          <legend className="label-mono text-muted-foreground">Material</legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MATERIALS.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={m.id === materialId}
                onClick={() => setMaterialId(m.id)}
                className={cn(chip, m.id === materialId && chipOn)}
              >
                <span className="block font-semibold leading-tight">{m.name}</span>
                <span
                  className={cn(
                    "mt-0.5 block text-xs",
                    m.id === materialId ? "text-ink/70" : "text-muted-foreground",
                  )}
                >
                  {m.tagline}
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-8 grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto]">
          <fieldset>
            <legend className="label-mono text-muted-foreground">Acabado</legend>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {FINISHES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={f.id === finishId}
                  onClick={() => setFinishId(f.id)}
                  className={cn(chip, f.id === finishId && chipOn)}
                >
                  <span className="block font-semibold leading-tight">{f.name}</span>
                  <span
                    className={cn(
                      "mt-0.5 block font-mono text-xs",
                      f.id === finishId ? "text-ink/70" : "text-muted-foreground",
                    )}
                  >
                    capa {f.layer}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <p className="label-mono text-muted-foreground">Cantidad</p>
            <div className="mt-3 inline-grid h-[3.9rem] grid-cols-[auto_3rem_auto] items-center rounded-xl border">
              <button
                type="button"
                aria-label="Quitar una unidad"
                disabled={qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="grid h-full w-12 cursor-pointer place-items-center transition-colors hover:text-lime disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="size-4" />
              </button>
              <span data-testid="calc-qty" className="text-center font-mono text-lg font-semibold">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Agregar una unidad"
                disabled={qty >= ESTIMATE.maxQty}
                onClick={() => setQty((q) => Math.min(ESTIMATE.maxQty, q + 1))}
                className="grid h-full w-12 cursor-pointer place-items-center transition-colors hover:text-lime disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="relative flex flex-col overflow-hidden rounded-3xl bg-lime p-6 text-ink sm:p-8">
        <div
          className="hatch absolute -right-12 -top-12 size-48 rounded-full text-ink/15"
          aria-hidden
        />
        <p className="label-mono relative">Tu pieza costaría entre</p>
        <p
          className="display relative mt-3 text-[clamp(2.6rem,6vw,4.2rem)]"
          aria-live="polite"
          data-testid="calc-result"
        >
          <Price cop={result.low} /> <span className="text-ink/50">y</span>{" "}
          <Price cop={result.high} />
        </p>
        <dl className="relative mt-6 grid gap-2 border-t border-ink/20 pt-5 text-sm">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
            <dt className="text-ink/70">Valor aproximado por unidad</dt>
            <dd className="font-mono font-semibold">
              <Price cop={result.unit} />
            </dd>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
            <dt className="text-ink/70">Descuento por cantidad</dt>
            <dd className="font-mono font-semibold">
              {result.bulk ? `−${ESTIMATE.bulkPercent} %` : `desde ${ESTIMATE.bulkFrom} unidades`}
            </dd>
          </div>
        </dl>
        <p className="relative mt-5 text-sm text-ink/75">
          Es una guía. El valor final depende de la forma de la pieza y lo confirmamos contigo antes
          de imprimir.
        </p>
        <div className="relative mt-auto grid gap-3 pt-7">
          <a
            href={whatsappLink(message)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-4 font-semibold text-bone transition-transform hover:scale-[1.02]"
          >
            <MessageCircle className="size-4" /> Confirmar este valor por WhatsApp
          </a>
          <Link
            to="/cotizar"
            className="group inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink px-6 py-3.5 font-semibold transition-colors hover:bg-ink hover:text-bone"
          >
            Enviar mi idea con detalles{" "}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
