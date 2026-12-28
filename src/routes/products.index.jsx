import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import SiteShell from "@/components/layout/SiteShell";
import ProductCard from "@/components/product/ProductCard";
import ProductFilters, { PRICE_BANDS } from "@/components/product/ProductFilters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CATEGORIES, categoryName } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/products/")({
  validateSearch: (search) => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    category: typeof search.category === "string" ? search.category : undefined,
    band: typeof search.band === "string" ? search.band : undefined,
    rating: typeof search.rating === "string" ? search.rating : undefined,
    inStock: search.inStock === "1" ? "1" : undefined,
    deals: search.deals === "1" ? "1" : undefined,
    sort: typeof search.sort === "string" ? search.sort : undefined,
  }),
  component: ProductsPage,
  head: () => ({
    meta: [
      { title: "Shop all products — CARTIFY" },
      {
        name: "description",
        content:
          "Browse the full CARTIFY catalogue — electronics, fashion, home and everyday essentials with filters for price, rating and category.",
      },
    ],
  }),
});

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "new", label: "Newest first" },
];

function ProductsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [term, setTerm] = useState(search.q ?? "");
  const [open, setOpen] = useState(false);

  const [apiProducts, setApiProducts] = useState([]);
const [loading, setLoading] = useState(true);
const [apiError, setApiError] = useState("");

useEffect(() => {
  fetch("http://localhost:8080/api/products")
  .then((response) => {
      if (!response.ok) throw new Error("Failed to load products");
      return response.json();
    })
    .then((data) => {
      const formatted = data.map((p) => ({
        ...p,
        id: p.externalId || String(p.id),
        name: p.title,
        image: p.imageUrl,
        stock: p.stockQuantity ?? 0,
        compareAt: p.originalPrice,
        reviews: p.reviewCount ?? 0,
        price: Number(p.price),
        rating: Number(p.rating ?? 0),
        tagline: p.tagline ?? "",
        highlights: p.highlights ?? [],
      }));

      setApiProducts(formatted);
    })
    .catch((error) => setApiError(error.message))
    .finally(() => setLoading(false));
}, []);

  useEffect(() => {
    setTerm(search.q ?? "");
  }, [search.q]);

  const update = (patch) =>
    navigate({ to: "/products", search: (prev) => ({ ...prev, ...patch }), replace: true });

  const clearAll = () =>
    navigate({ to: "/products", search: {}, replace: true });

  const products = useMemo(() => {
  let list = apiProducts.slice();
    if (search.q) {
      const q = search.q.toLowerCase();
      list = list.filter(
        (product) =>
          product.name.toLowerCase().includes(q) ||
          product.tagline.toLowerCase().includes(q) ||
          categoryName(product.category).toLowerCase().includes(q),
      );
    }
    if (search.category) list = list.filter((product) => product.category === search.category);
    if (search.band) {
      const band = PRICE_BANDS.find((item) => item.id === search.band);
      if (band) list = list.filter((p) => p.price >= band.min && p.price <= band.max);
    }
    if (search.rating) list = list.filter((p) => p.rating >= Number(search.rating));
    if (search.inStock === "1") list = list.filter((p) => p.stock > 0);
    if (search.deals === "1") list = list.filter((p) => p.compareAt > p.price);

    if (search.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (search.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (search.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    if (search.sort === "new")
      list.sort(
        (a, b) =>
          Number(b.badge === "New") - Number(a.badge === "New") || b.rating - a.rating,
      );
    return list;
  }, [search, apiProducts]);

  const activeFilters = [
    search.category && {
      key: "category",
      label: categoryName(search.category),
      clear: () => update({ category: undefined }),
    },
    search.band && {
      key: "band",
      label: PRICE_BANDS.find((band) => band.id === search.band)?.label ?? "Price",
      clear: () => update({ band: undefined }),
    },
    search.rating && {
      key: "rating",
      label: `${search.rating}★ & above`,
      clear: () => update({ rating: undefined }),
    },
    search.inStock && {
      key: "inStock",
      label: "In stock",
      clear: () => update({ inStock: undefined }),
    },
    search.deals && {
      key: "deals",
      label: "On offer",
      clear: () => update({ deals: undefined }),
    },
  ].filter(Boolean);

  const submitSearch = (event) => {
    event.preventDefault();
    update({ q: term.trim() || undefined });
  };

  return (
    <SiteShell>
      <div className="border-b border-border/70 bg-secondary/40">
        <div className="container-page py-8 sm:py-10">
          <nav className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <Link to="/" className="hover:text-electric">
              Home
            </Link>
            <span>/</span>
            <span className="text-navy">{search.category ? categoryName(search.category) : "Shop"}</span>
          </nav>
          <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
            {search.category ? categoryName(search.category) : "All products"}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {apiProducts.length} {products.length === 1 ? "product" : "products"} · Free delivery
            over ₹999 · Cash on delivery available across India.
          </p>

          <form onSubmit={submitSearch} className="mt-6 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Search the catalogue"
                aria-label="Search products"
                className="h-11 rounded-full bg-white pl-10"
              />
            </div>
            <Button type="submit" className="h-11 rounded-full px-6">
              Search
            </Button>
          </form>
        </div>
      </div>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[240px_1fr] lg:gap-10 lg:py-10">
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <ProductFilters search={search} onChange={update} onClear={clearAll} />
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="rounded-full lg:hidden">
                    <SlidersHorizontal className="mr-2 h-4 w-4" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[86%] max-w-sm overflow-y-auto">
                  <SheetTitle className="font-heading text-lg">Filters</SheetTitle>
                  <div className="mt-6">
                    <ProductFilters search={search} onChange={update} onClear={clearAll} />
                  </div>
                </SheetContent>
              </Sheet>
              <p className="hidden text-[13px] text-muted-foreground sm:block">
                Showing <span className="font-semibold text-navy">{apiProducts.length}</span> of{" "}
                {apiProducts.length}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[12px] text-muted-foreground">Sort</span>
              <Select
                value={search.sort ?? "featured"}
                onValueChange={(value) =>
                  update({ sort: value === "featured" ? undefined : value })
                }
              >
                <SelectTrigger className="h-10 w-[180px] rounded-full bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORTS.map((sort) => (
                    <SelectItem key={sort.value} value={sort.value}>
                      {sort.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {activeFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={filter.clear}
                  className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-[12px] font-medium text-navy transition hover:bg-secondary/70"
                >
                  {filter.label}
                  <X className="h-3 w-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="text-[12px] font-semibold text-electric hover:underline"
              >
                Clear all
              </button>
            </div>
          )}

          {products.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-dashed border-border bg-secondary/30 px-6 py-16 text-center">
              <p className="font-heading text-lg font-semibold">No products match those filters</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Try widening your price range or clearing the search to see the full catalogue.
              </p>
              <Button onClick={clearAll} className="mt-6 rounded-full">
                Reset filters
              </Button>
            </div>
          ) : (
            <div className={cn("mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3")}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </SiteShell>
  );
}
