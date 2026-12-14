import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { SITE, whatsappLink } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-bone">
      <div className="hatch h-3 text-lime" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Logo className="w-44" />
          <p className="mt-5 max-w-sm text-sm text-bone/70">
            Estudio de impresión 3D en {SITE.region}. Imprimimos productos listos y piezas a medida,
            capa por capa.
          </p>
        </div>
        <nav aria-label="Pie de página" className="flex flex-col gap-2.5 text-sm">
          <p className="label-mono mb-1 text-bone/50">Explorar</p>
          <Link to="/productos" className="hover:text-lime">
            Productos
          </Link>
          <Link to="/foto-a-3d" className="hover:text-lime">
            Foto a 3D
          </Link>
          <Link to="/cotizar" className="hover:text-lime">
            Cotizar una pieza
          </Link>
          <Link to="/carrito" className="hover:text-lime">
            Carrito
          </Link>
          <Link to="/garantia" className="hover:text-lime">
            Garantías
          </Link>
          <Link to="/privacidad" className="hover:text-lime">
            Políticas de privacidad
          </Link>
        </nav>
        <div className="text-sm">
          <p className="label-mono mb-3 text-bone/50">Hablemos</p>
          <a
            href={whatsappLink("Hola Urabá 3D, quiero información.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 font-semibold text-ink transition-transform hover:scale-105"
          >
            <MessageCircle className="size-4" /> {SITE.whatsappDisplay}
          </a>
          <p className="mt-4 text-bone/60">Envíos nacionales a toda Colombia.</p>
        </div>
      </div>
      <div className="border-t border-bone/10">
        <p className="label-mono mx-auto max-w-7xl px-4 py-5 text-bone/45">
          © {SITE.fullName} · Precios en pesos colombianos; el valor en dólares es de referencia.
        </p>
      </div>
    </footer>
  );
}

export function WhatsAppFab() {
  return (
    <a
      href={whatsappLink("Hola Urabá 3D, tengo una idea para imprimir.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribir por WhatsApp"
      className="fixed bottom-5 right-5 z-30 grid size-14 place-items-center rounded-full bg-lime text-ink shadow-lift ring-1 ring-ink/10 transition-transform hover:scale-110"
    >
      <MessageCircle className="size-6" />
    </a>
  );
}
