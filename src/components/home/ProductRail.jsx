import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";

export default function ProductRail({
  eyebrow,
  title,
  description,
  products,
  search,
  linkLabel = "View all",
}) {
  return (
    <section className="container-page pt-14 sm:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            {title}
          </h2>
          {description && (
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <Link
          to="/products"
          search={search}
          className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-electric"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}