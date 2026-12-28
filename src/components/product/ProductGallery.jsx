import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const VIEWS = [
  { label: "Front", fx: 0.5, fy: 0.5, zoom: "" },
  { label: "Detail", fx: 0.42, fy: 0.4, zoom: "scale-[1.22]" },
  { label: "Angle", fx: 0.62, fy: 0.58, zoom: "scale-110" },
];

export default function ProductGallery({ product }) {
  const [active, setActive] = useState(0);
  const view = VIEWS[active];

  const step = (delta) => setActive((prev) => (prev + delta + VIEWS.length) % VIEWS.length);

  return (
    <div className="flex flex-col gap-3">
      <div className="group relative aspect-square overflow-hidden rounded-3xl border border-border/70 bg-secondary/50">
        <Image
          src={product.image}
          alt={`${product.name} — ${view.label.toLowerCase()} view`}
          className={cn(
            "h-full w-full object-cover transition-transform duration-500",
            view.zoom,
          )}
        />
        {product.badge && (
          <span className="absolute left-4 top-4 rounded-full bg-navy px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
            {product.badge}
          </span>
        )}
        <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous image"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-navy shadow-sm backdrop-blur transition hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-navy backdrop-blur">
            {view.label}
          </span>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next image"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-navy shadow-sm backdrop-blur transition hover:bg-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {VIEWS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Show ${item.label.toLowerCase()} view`}
            aria-pressed={active === index}
            className={cn(
              "relative aspect-square overflow-hidden rounded-xl border-2 bg-secondary/50 transition",
              active === index ? "border-electric" : "border-transparent hover:border-border",
            )}
          >
            <Image
              src={product.image}
              alt=""
              className={cn("h-full w-full object-cover", item.zoom)}
            />
          </button>
        ))}
      </div>
    </div>
  );
}