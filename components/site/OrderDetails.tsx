import { useServerFn } from "@tanstack/react-start";
import { Box, FileUp, ImageIcon, Loader2, SlidersHorizontal, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FILAMENTS, MATERIALS, getProduct } from "@/lib/catalog";
import { createUploadUrl } from "@/lib/orders.functions";
import {
  UPLOAD_RULES,
  checkUpload,
  describeDetails,
  detailsSchema,
  type OrderDetails,
} from "@/lib/orders.schema";
import { ESTIMATE, estimatePrice } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { QtyStepper } from "./CartDrawer";
import { inputClass } from "./Field";
import { Price } from "./Price";

type Custom = NonNullable<OrderDetails["custom"]>;
const NEW_CUSTOM: Custom = {
  materialId: "pla",
  colorId: "lima",
  widthCm: 10,
  heightCm: 10,
  depthCm: 5,
  qty: 1,
};
const DIMS = [
  ["widthCm", "Ancho"],
  ["heightCm", "Alto"],
  ["depthCm", "Fondo"],
] as const;

function Swatches({
  value,
  onPick,
  label,
}: {
  value: string;
  onPick: (id: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {FILAMENTS.map((f) => (
        <button
          key={f.id}
          type="button"
          title={f.name}
          aria-label={`${label}: ${f.name}`}
          aria-pressed={value === f.id}
          onClick={() => onPick(f.id)}
          className={cn(
            "size-8 cursor-pointer rounded-full border transition-transform hover:scale-110",
            value === f.id && "ring-3 ring-ring ring-offset-2 ring-offset-background",
          )}
          style={{ background: f.swatch }}
        />
      ))}
    </div>
  );
}

/** Button in the cart that opens the order details: colors, quantities, a made-to-measure piece, files and a note. */
export function OrderDetailsButton({
  value,
  onChange,
  invalid,
}: {
  value: OrderDetails;
  onChange: (d: OrderDetails) => void;
  invalid: boolean;
}) {
  const { lines, setQty, setColor } = useStore();
  const [uploading, setUploading] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const sign = useServerFn(createUploadUrl);
  const summary = describeDetails(value);
  const custom = value.custom;
  const dimsOk = detailsSchema.safeParse(value).success;
  const material = MATERIALS.find((m) => m.id === custom?.materialId) ?? MATERIALS[0];
  const estimate = custom
    ? estimatePrice({
        sizeCm: Math.max(custom.widthCm, custom.heightCm, custom.depthCm),
        copPerCm2: material.copPerCm2,
        finishId: "estandar",
        qty: custom.qty,
      })
    : null;

  const setCustom = (patch: Partial<Custom>) =>
    onChange({ ...value, custom: { ...(custom ?? NEW_CUSTOM), ...patch } });

  const upload = async (picked: File[]) => {
    const room = UPLOAD_RULES.maxFiles - value.files.length;
    if (picked.length > room)
      toast.error(`Puedes adjuntar hasta ${UPLOAD_RULES.maxFiles} archivos.`);
    const added: OrderDetails["files"] = [];
    for (const file of picked.slice(0, Math.max(0, room))) {
      const check = checkUpload(file.name, file.size);
      if (!check.ok) {
        toast.error(`${file.name}: ${check.error}`);
        continue;
      }
      setUploading((n) => n + 1);
      try {
        const link = await sign({ data: { name: file.name, size: file.size } });
        if (!link.ok) throw new Error(link.error);
        const { supabase } = await import("@/integrations/supabase/client");
        const { error } = await supabase.storage
          .from(UPLOAD_RULES.bucket)
          .uploadToSignedUrl(link.path, link.token, file, {
            contentType: check.kind === "imagen" ? file.type : "application/octet-stream",
          });
        if (error) throw new Error("upload");
        added.push({ path: link.path, name: file.name.slice(0, 120), kind: link.kind });
      } catch {
        toast.error(`No pudimos subir ${file.name}. Intenta de nuevo.`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (added.length > 0) {
      onChange({ ...value, files: [...value.files, ...added] });
      toast.success(
        added.length === 1 ? "Archivo adjuntado" : `${added.length} archivos adjuntados`,
      );
    }
  };

  return (
    <Dialog>
      <div className="border-t py-4">
        <DialogTrigger asChild>
          <button
            id="details"
            type="button"
            aria-invalid={invalid}
            className="grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors hover:border-lime aria-[invalid=true]:border-destructive"
          >
            <SlidersHorizontal className="size-5" />
            <span className="min-w-0">
              <span className="block font-semibold">Detalles del pedido</span>
              <span className="block truncate text-sm text-muted-foreground">
                Colores, medidas, cantidades y archivos
              </span>
            </span>
            {summary.length > 0 ? (
              <span className="grid size-6 animate-pop place-items-center rounded-full bg-lime font-mono text-xs font-semibold text-ink">
                {summary.length}
              </span>
            ) : null}
          </button>
        </DialogTrigger>
        {summary.length > 0 ? (
          <ul
            data-testid="detalles-resumen"
            className="mt-3 space-y-1 text-sm text-muted-foreground"
          >
            {summary.map((t) => (
              <li key={t} className="truncate">
                · {t}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
        <DialogHeader className="border-b p-6 text-left">
          <DialogTitle className="font-display text-4xl font-black uppercase leading-none">
            Detalles del pedido
          </DialogTitle>
          <DialogDescription>
            Ajusta tus productos y, si quieres, pide una impresión a tu medida con tus archivos.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-8 p-6">
          <section>
            <h3 className="label-mono text-muted-foreground">Tus productos</h3>
            <ul className="mt-3 divide-y rounded-xl border">
              {lines.map((line) => {
                const p = getProduct(line.slug);
                if (!p) return null;
                return (
                  <li
                    key={`${line.slug}-${line.colorId}`}
                    className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"
                  >
                    <p className="truncate font-semibold">{p.name}</p>
                    <Swatches
                      value={line.colorId}
                      onPick={(id) => setColor(line.slug, line.colorId, id)}
                      label={`Color de ${p.name}`}
                    />
                    <QtyStepper
                      qty={line.qty}
                      onChange={(n) => setQty(line.slug, line.colorId, n)}
                      label={p.name}
                    />
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border p-4">
              <input
                type="checkbox"
                className="size-5 cursor-pointer accent-lime"
                checked={custom !== null}
                onChange={(e) =>
                  onChange({ ...value, custom: e.target.checked ? NEW_CUSTOM : null })
                }
              />
              <span>
                <span className="block font-semibold">Agregar una impresión personalizada</span>
                <span className="block text-sm text-muted-foreground">
                  Una pieza a tu medida. La cotizamos aparte y te confirmamos el valor por WhatsApp.
                </span>
              </span>
            </label>

            {custom ? (
              <div className="mt-4 animate-rise space-y-5 rounded-xl border p-4">
                <div>
                  <p className="mb-2 text-sm font-semibold">Material</p>
                  <div
                    role="group"
                    aria-label="Material"
                    className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                  >
                    {MATERIALS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={custom.materialId === m.id}
                        onClick={() => setCustom({ materialId: m.id })}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors hover:border-lime",
                          custom.materialId === m.id && "border-lime bg-lime text-ink",
                        )}
                      >
                        {m.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold">Color</p>
                  <Swatches
                    value={custom.colorId}
                    onPick={(id) => setCustom({ colorId: id })}
                    label="Color de la pieza a medida"
                  />
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold">
                    Dimensiones{" "}
                    <span className="font-normal text-muted-foreground">· en centímetros</span>
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {DIMS.map(([key, label]) => (
                      <label key={key} className="text-sm text-muted-foreground">
                        {label}
                        <input
                          type="number"
                          inputMode="decimal"
                          min={1}
                          max={ESTIMATE.maxCm}
                          step={0.5}
                          className={cn(inputClass, "mt-1 text-foreground")}
                          value={custom[key] || ""}
                          onChange={(e) => setCustom({ [key]: Number(e.target.value) })}
                          aria-invalid={custom[key] < 1 || custom[key] > ESTIMATE.maxCm}
                        />
                      </label>
                    ))}
                  </div>
                  {!dimsOk ? (
                    <p role="alert" className="mt-2 text-sm text-destructive">
                      Cada medida va de 1 a {ESTIMATE.maxCm} cm. Para piezas más grandes, escríbenos
                      por WhatsApp.
                    </p>
                  ) : null}
                </div>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <p className="text-sm font-semibold">Cantidad</p>
                  <QtyStepper
                    qty={custom.qty}
                    onChange={(n) => setCustom({ qty: Math.min(ESTIMATE.maxQty, Math.max(1, n)) })}
                    label="la pieza a medida"
                  />
                </div>
                {estimate && dimsOk ? (
                  <p
                    data-testid="detalles-estimado"
                    className="rounded-lg bg-lime/15 px-3 py-2.5 text-sm"
                  >
                    Valor estimado: entre{" "}
                    <strong>
                      <Price cop={estimate.low} />
                    </strong>{" "}
                    y{" "}
                    <strong>
                      <Price cop={estimate.high} />
                    </strong>
                    . No se suma al total de hoy.
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>

          <section>
            <h3 className="label-mono text-muted-foreground">Archivos e imágenes de referencia</h3>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void upload(Array.from(e.dataTransfer.files));
              }}
              className="mt-3 rounded-xl border-2 border-dashed p-5 text-center"
            >
              <FileUp className="mx-auto size-7" />
              <p className="mt-2 font-semibold">Arrastra tus archivos aquí</p>
              <p className="text-sm text-muted-foreground">
                Modelos STL u OBJ e imágenes JPG, PNG o WebP. Hasta {UPLOAD_RULES.maxFiles} archivos
                de 25 MB.
              </p>
              <input
                ref={fileInput}
                type="file"
                multiple
                accept=".stl,.obj,.jpg,.jpeg,.png,.webp"
                className="sr-only"
                aria-label="Adjuntar archivos"
                onChange={(e) => {
                  void upload(Array.from(e.target.files ?? []));
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                disabled={uploading > 0 || value.files.length >= UPLOAD_RULES.maxFiles}
                onClick={() => fileInput.current?.click()}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-foreground px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading > 0 ? <Loader2 className="size-4 animate-spin" /> : null}
                {uploading > 0 ? "Subiendo…" : "Elegir archivos"}
              </button>
            </div>
            {value.files.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {value.files.map((f) => (
                  <li
                    key={f.path}
                    className="grid animate-pop grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-3 py-2.5 text-sm"
                  >
                    {f.kind === "modelo" ? (
                      <Box className="size-4" />
                    ) : (
                      <ImageIcon className="size-4" />
                    )}
                    <span className="truncate">{f.name}</span>
                    <button
                      type="button"
                      aria-label={`Quitar ${f.name}`}
                      onClick={() =>
                        onChange({ ...value, files: value.files.filter((x) => x.path !== f.path) })
                      }
                      className="cursor-pointer text-muted-foreground hover:text-destructive"
                    >
                      <X className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          <section>
            <label htmlFor="details-notes" className="label-mono text-muted-foreground">
              Algo más que debamos saber
            </label>
            <textarea
              id="details-notes"
              rows={3}
              maxLength={1000}
              placeholder="Ej: es un regalo, lo necesito antes del 20, quiero el nombre en relieve…"
              className={cn(inputClass, "mt-3 h-auto py-3")}
              value={value.notes}
              onChange={(e) => onChange({ ...value, notes: e.target.value })}
            />
          </section>
        </div>

        <div className="sticky bottom-0 border-t bg-background p-4">
          <DialogClose asChild>
            <button
              type="button"
              disabled={uploading > 0}
              className="w-full cursor-pointer rounded-full bg-primary py-3.5 font-semibold text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              Guardar detalles
            </button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
