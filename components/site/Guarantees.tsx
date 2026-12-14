import { Link } from "@tanstack/react-router";
import { Eye, MessageCircle, PackageCheck, ShieldCheck } from "lucide-react";
import { GUARANTEES } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

const ICONS = {
  defectos: ShieldCheck,
  envio: PackageCheck,
  aprobacion: Eye,
  asesoria: MessageCircle,
} as const;

export function GuaranteeGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {GUARANTEES.map((g, i) => {
        const Icon = ICONS[g.id];
        return (
          <Reveal key={g.id} delay={i * 0.08} className="h-full">
            <li className="group h-full rounded-2xl border bg-card/80 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-lime">
              <span className="grid size-12 place-items-center rounded-xl bg-lime text-ink transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                <Icon className="size-6" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-black uppercase leading-none">
                {g.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{g.text}</p>
            </li>
          </Reveal>
        );
      })}
    </ul>
  );
}

/** Short list for the product page and the cart. */
export function GuaranteeList({ className }: { className?: string }) {
  return (
    <ul className={cn("space-y-2.5 rounded-xl border p-4 text-sm", className)}>
      {GUARANTEES.slice(0, 3).map((g) => {
        const Icon = ICONS[g.id];
        return (
          <li key={g.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5">
            <Icon className="size-4 text-lime-deep dark:text-lime" />
            <span>{g.title}</span>
          </li>
        );
      })}
      <li>
        <Link
          to="/garantia"
          className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Ver cómo funciona la garantía
        </Link>
      </li>
    </ul>
  );
}
