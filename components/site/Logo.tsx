import logo from "@/assets/uraba3d-logo.png.asset.json";
import { cn } from "@/lib/utils";

/** The brand wordmark, tinted with the current text color so it works in day and night mode. */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Urabá 3D Studios"
      className={cn("block aspect-[1284/536] bg-current", className)}
      style={{
        maskImage: `url(${logo.url})`,
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      }}
    />
  );
}
