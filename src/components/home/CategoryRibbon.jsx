import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Camera,
  Headphones,
  Lamp,
  Laptop,
  Shirt,
  ShoppingBasket,
  Watch,
} from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";

const ICONS = {
  audio: Headphones,
  wearables: Watch,
  computing: Laptop,
  photography: Camera,
  home: Lamp,
  fashion: Shirt,
  essentials: ShoppingBasket,
};

export default function CategoryRibbon() {
  return (
    <section className="container-page pt-14 sm:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Browse</p>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Shop by category
          </h2>
        </div>
        <Link
          to="/products"
          className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-electric"
        >
          View all products
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {CATEGORIES.map((category) => {
          const Icon = ICONS[category.slug] ?? ShoppingBasket;
          const count = PRODUCTS.filter((p) => p.category === category.slug).length;
          return (
            <Link
              key={category.slug}
              to="/products"
              search={{ category: category.slug }}
              className="group flex flex-col justify-between gap-6 rounded-2xl border border-border/70 bg-secondary/40 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-electric/30 hover:bg-white hover:shadow-card"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-navy shadow-sm transition-colors group-hover:bg-electric group-hover:text-white">
                <Icon className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <div>
                <p className="font-heading text-[15px] font-semibold tracking-tight">
                  {category.name}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {count} {count === 1 ? "product" : "products"}
                </p>
              </div>
            </Link>
          );
        })}

        <Link
          to="/products"
          search={{ deals: "1" }}
          className="group flex flex-col justify-between gap-6 rounded-2xl bg-navy p-5 text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-cyan">
            <ArrowUpRight className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <div>
            <p className="font-heading text-[15px] font-semibold tracking-tight">Today&apos;s deals</p>
            <p className="mt-1 text-xs text-white/60">Up to 40% off</p>
          </div>
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Shop by budget
        </span>
        {[
          { id: "0-999", label: "Under ₹1,000" },
          { id: "1000-2999", label: "₹1,000 – ₹2,999" },
          { id: "3000-9999", label: "₹3,000 – ₹9,999" },
          { id: "10000-", label: "₹10,000+" },
        ].map((band) => (
          <Link
            key={band.id}
            to="/products"
            search={{ band: band.id }}
            className="rounded-full border border-border px-3.5 py-1.5 text-[12px] font-medium text-foreground/70 transition-colors hover:border-electric hover:text-electric"
          >
            {band.label}
          </Link>
        ))}
      </div>
    </section>
  );
}