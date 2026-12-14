import { ClientOnly, Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ImageUp, Pause, Play, Sparkles } from "lucide-react";
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Slider } from "@/components/ui/slider";
import logo from "@/assets/uraba3d-logo.png.asset.json";
import { FILAMENTS } from "@/lib/catalog";
import { imageToHeights, smoothHeights, type HeightMap } from "@/lib/relief";
import { cn } from "@/lib/utils";

const ReliefViewer = lazy(() => import("@/components/three/ReliefViewer"));

export const Route = createFileRoute("/foto-a-3d")({
  head: () => ({
    meta: [
      { title: "Foto a 3D · Convierte tu imagen en una maqueta 3D · Urabá 3D" },
      {
        name: "description",
        content:
          "Sube una foto y mira al instante una maqueta 3D en relieve que puedes girar, ajustar y cotizar.",
      },
      { property: "og:title", content: "Foto a 3D · Urabá 3D" },
      { property: "og:description", content: "Convierte tu foto en un relieve 3D en segundos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PhotoTo3D,
});

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo cargar la imagen"));
    img.src = src;
  });
}

function PhotoTo3D() {
  const [raw, setRaw] = useState<HeightMap | null>(null);
  const [sourceName, setSourceName] = useState("Ejemplo: logo Urabá 3D");
  const [depth, setDepth] = useState(0.45);
  const [smooth, setSmooth] = useState(1);
  const [invert, setInvert] = useState(false);
  const [color, setColor] = useState<string>(FILAMENTS[2].swatch);
  const [spin, setSpin] = useState(true);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const loadExample = async () => {
    const img = await loadImage(logo.url);
    setRaw(imageToHeights(img, img.naturalWidth, img.naturalHeight));
    setSourceName("Ejemplo: logo Urabá 3D");
    setInvert(false);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setSpin(false);
    void loadExample().catch(() => undefined);
  }, []);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Ese archivo no es una imagen. Prueba con JPG o PNG.");
      return;
    }
    try {
      const url = URL.createObjectURL(file);
      const img = await loadImage(url);
      setRaw(imageToHeights(img, img.naturalWidth, img.naturalHeight));
      URL.revokeObjectURL(url);
      setSourceName(file.name);
      toast.success("¡Listo! Tu foto ya es un modelo 3D");
    } catch {
      toast.error("No pudimos leer esa imagen. Prueba con otra.");
    }
  };

  const map = useMemo(() => (raw ? smoothHeights(raw, smooth) : null), [raw, smooth]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <p className="label-mono animate-rise text-muted-foreground">Herramienta gratuita</p>
      <h1 className="display mt-3 animate-rise text-6xl sm:text-8xl">
        Foto a <span className="marker">3D</span>
      </h1>
      <p className="mt-4 max-w-2xl animate-rise text-lg text-muted-foreground">
        Sube una foto y mira al instante una maqueta en relieve de lo que podemos imprimir: cuadros,
        litofanías, placas y recuerdos. Tu imagen se procesa en tu dispositivo y no se sube a ningún
        lado.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="order-2 space-y-6 lg:order-1">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void handleFile(e.dataTransfer.files[0]);
            }}
            className={cn(
              "rounded-2xl border-2 border-dashed p-6 text-center transition-colors",
              dragging ? "border-lime-deep bg-lime/20" : "bg-card",
            )}
          >
            <ImageUp className="mx-auto size-8" />
            <p className="mt-3 font-semibold">Arrastra tu foto aquí</p>
            <p className="text-sm text-muted-foreground">
              JPG o PNG. Funcionan mejor las fotos con buen contraste.
            </p>
            <input
              ref={fileInput}
              id="foto"
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Subir foto"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="mt-4 w-full cursor-pointer rounded-full bg-primary py-3 font-semibold text-primary-foreground transition-transform hover:scale-[1.02]"
            >
              Elegir foto
            </button>
            <button
              type="button"
              onClick={() => void loadExample()}
              className="mt-2 inline-flex cursor-pointer items-center gap-1.5 py-1 text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              <Sparkles className="size-3.5" /> Ver el ejemplo
            </button>
          </div>

          <div className="space-y-6 rounded-2xl border bg-card p-6">
            <div>
              <div className="mb-3 flex justify-between text-sm font-semibold">
                <span id="lbl-depth">Profundidad del relieve</span>
                <span className="font-mono text-muted-foreground">{Math.round(depth * 10)} mm</span>
              </div>
              <Slider
                aria-labelledby="lbl-depth"
                min={0.1}
                max={1}
                step={0.05}
                value={[depth]}
                onValueChange={(v) => setDepth(v[0] ?? depth)}
              />
            </div>
            <div>
              <div className="mb-3 flex justify-between text-sm font-semibold">
                <span id="lbl-smooth">Suavizado</span>
                <span className="font-mono text-muted-foreground">{smooth}</span>
              </div>
              <Slider
                aria-labelledby="lbl-smooth"
                min={0}
                max={4}
                step={1}
                value={[smooth]}
                onValueChange={(v) => setSmooth(v[0] ?? smooth)}
              />
            </div>
            <div>
              <p className="mb-3 text-sm font-semibold">Estilo</p>
              <div
                role="group"
                aria-label="Estilo"
                className="grid grid-cols-2 gap-1 rounded-full border p-1 text-sm font-semibold"
              >
                {[
                  [false, "Relieve"],
                  [true, "Litofanía"],
                ].map(([val, label]) => (
                  <button
                    key={String(label)}
                    type="button"
                    aria-pressed={invert === val}
                    onClick={() => setInvert(val as boolean)}
                    className={cn(
                      "cursor-pointer rounded-full py-2 transition-colors",
                      invert === val ? "bg-lime text-ink" : "text-muted-foreground",
                    )}
                  >
                    {label as string}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {invert
                  ? "Las zonas oscuras quedan más gruesas: ideal para ver con luz detrás."
                  : "Las zonas claras sobresalen: ideal para placas y cuadros."}
              </p>
            </div>
            <div>
              <p className="mb-3 text-sm font-semibold">Color del filamento</p>
              <div className="flex flex-wrap gap-2.5">
                {FILAMENTS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-label={`Filamento ${f.name}`}
                    aria-pressed={color === f.swatch}
                    onClick={() => setColor(f.swatch)}
                    className={cn(
                      "size-9 cursor-pointer rounded-full border transition-transform hover:scale-110",
                      color === f.swatch && "ring-3 ring-ring ring-offset-2 ring-offset-card",
                    )}
                    style={{ background: f.swatch }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <div className="grid-paper relative h-[420px] overflow-hidden rounded-3xl border bg-card sm:h-[560px]">
            <span className="label-mono absolute left-4 top-4 z-10 max-w-[60%] truncate rounded-full bg-foreground px-2.5 py-1 text-background">
              {sourceName}
            </span>
            <button
              type="button"
              onClick={() => setSpin((s) => !s)}
              className="absolute right-4 top-4 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-sm font-medium"
            >
              {spin ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              {spin ? "Pausar giro" : "Girar"}
            </button>
            <ClientOnly fallback={null}>
              <Suspense
                fallback={
                  <p className="grid h-full place-items-center text-muted-foreground">
                    Preparando el visor 3D…
                  </p>
                }
              >
                {map ? (
                  <ReliefViewer map={map} depth={depth} invert={invert} color={color} spin={spin} />
                ) : (
                  <p className="grid h-full place-items-center text-muted-foreground">
                    Sube una foto para ver tu modelo
                  </p>
                )}
              </Suspense>
            </ClientOnly>
            <p className="label-mono pointer-events-none absolute inset-x-4 bottom-4 text-center text-muted-foreground">
              Arrastra para girar · rueda o pellizco para acercar
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 items-center gap-4 rounded-2xl bg-ink p-6 text-bone sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0">
              <p className="font-display text-3xl font-black uppercase leading-none">
                ¿Te gusta cómo se ve?
              </p>
              <p className="mt-1.5 text-sm text-bone/70">
                Es una vista previa. Al cotizar afinamos el modelo, el tamaño y el material contigo.
              </p>
            </div>
            <Link
              to="/cotizar"
              search={{ origen: "foto" }}
              className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-lime px-6 py-3.5 font-semibold text-ink transition-transform hover:scale-[1.03]"
            >
              Cotizar esta pieza{" "}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
