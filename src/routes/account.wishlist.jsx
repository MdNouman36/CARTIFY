import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/product/ProductCard";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/account/wishlist")({
  component: WishlistPage,
  head: () => ({ meta: [{ title: "Wishlist — CARTIFY" }] }),
});

function WishlistPage() {
  const { wishlistProducts } = useStore();

  if (wishlistProducts.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-secondary/30 px-6 py-16 text-center">
        <Heart className="mx-auto h-8 w-8 text-muted-foreground" strokeWidth={1.6} />
        <p className="mt-4 font-heading text-lg font-semibold">Your wishlist is empty</p>
        <p className="mx-auto mt-1.5 max-w-xs text-sm text-muted-foreground">
          Tap the heart on any product to keep it here for later.
        </p>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/products">Find something you love</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-heading text-xl font-bold tracking-tight">Saved items</h2>
        <p className="text-[12px] text-muted-foreground">
          {wishlistProducts.length} {wishlistProducts.length === 1 ? "product" : "products"}
        </p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        {wishlistProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}