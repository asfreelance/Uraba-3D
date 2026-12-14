import { formatPrice } from "@/lib/pricing";
import { useStore } from "@/lib/store";

export function Price({ cop, className }: { cop: number; className?: string }) {
  const { currency } = useStore();
  return <span className={className}>{formatPrice(cop, currency)}</span>;
}
