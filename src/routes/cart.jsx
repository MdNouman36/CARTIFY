import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Image } from "@/components/ui/image";
import { categoryName, money } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/cart")({
  component: CartPage,
  head: () => ({ meta: [{ title: "Your cart — CARTIFY" }] }),
});

function CartPage() {
  const {
    cartLines,
    cartCount,
    setQty,
    removeFromCart,
    subtotal,
    discount,
    shipping,
    total,
    coupon,
    applyCoupon,
    removeCoupon,
  } = useStore();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const submitCoupon = (event) => {
    event.preventDefault();
    const result = applyCoupon(code);
    if (result.ok) {
      toast.success(result.message);
      setCode("");
      setError("");
    } else {
      setError(result.message);
    }
  };

  if (cartLines.length === 0) {
    return (
      <SiteShell>
        <div className="container-page py-20 text-center sm:py-28">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-secondary text-electric">
            <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
          </span>
          <h1 className="mt-6 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Your cart is empty
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Everything you add stays here until you check out. Start with this week&apos;s
            trending picks.
          </p>
          <Button asChild className="mt-7 rounded-full px-7">
            <Link to="/products">
              Start shopping
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <div className="container-page py-8 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Bag</p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight">
              Your cart
            </h1>
          </div>
          <p className="text-[13px] text-muted-foreground">
            {cartCount} {cartCount === 1 ? "item" : "items"} · Free delivery over ₹999
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-10">
          <div className="divide-y divide-border/70 rounded-3xl border border-border/70 bg-white">
            {cartLines.map((line) => (
              <div key={line.id} className="flex gap-4 p-4 sm:p-5">
                <Link
                  to="/products/$productId"
                  params={{ productId: line.id }}
                  className="h-24 w-24 flex-none overflow-hidden rounded-xl bg-secondary/60 sm:h-28 sm:w-28"
                >
                  <Image src={line.image} alt={line.name} className="h-full w-full object-cover" />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="eyebrow">{categoryName(line.category)}</p>
                      <Link
                        to="/products/$productId"
                        params={{ productId: line.id }}
                        className="mt-1 block truncate font-heading text-[15px] font-semibold hover:text-electric"
                      >
                        {line.name}
                      </Link>
                      <p className="mt-1 text-[12px] text-muted-foreground">{line.tagline}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removeFromCart(line.id);
                        toast.success(`${line.name} removed`);
                      }}
                      aria-label={`Remove ${line.name}`}
                      className="grid h-8 w-8 flex-none place-items-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                    <div className="flex h-9 items-center rounded-full border border-border">
                      <button
                        type="button"
                        onClick={() => setQty(line.id, line.qty - 1)}
                        aria-label="Decrease quantity"
                        className="grid h-9 w-9 place-items-center rounded-l-full hover:bg-secondary"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-[13px] font-bold">{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty(line.id, line.qty + 1)}
                        aria-label="Increase quantity"
                        className="grid h-9 w-9 place-items-center rounded-r-full hover:bg-secondary"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-heading text-base font-bold text-electric">
                        {money(line.price * line.qty)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {money(line.price)} each
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-card sm:p-6">
              <h2 className="font-heading text-lg font-bold tracking-tight">Order summary</h2>

              <div className="mt-5 space-y-3 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-semibold">{money(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount ({coupon.code})</span>
                    <span className="font-semibold">−{money(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-semibold">
                    {shipping === 0 ? "Free" : money(shipping)}
                  </span>
                </div>
                <div className="mt-3 flex justify-between border-t border-border/70 pt-3">
                  <span className="font-heading text-[15px] font-bold">Total</span>
                  <span className="font-heading text-[17px] font-extrabold text-electric">
                    {money(total)}
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-secondary/60 p-4">
                <p className="flex items-center gap-2 text-[12px] font-semibold text-navy">
                  <Tag className="h-3.5 w-3.5 text-electric" />
                  {coupon ? "Coupon applied" : "Have a coupon?"}
                </p>

                {coupon ? (
                  <div className="mt-2.5 flex items-center justify-between rounded-lg bg-white px-3 py-2">
                    <span className="font-mono text-[12px] font-semibold tracking-wide text-navy">
                      {coupon.code} · {coupon.percent}% off
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        toast.success("Coupon removed");
                      }}
                      aria-label="Remove coupon"
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submitCoupon} className="mt-2.5 flex gap-2">
                    <Input
                      value={code}
                      onChange={(event) => {
                        setCode(event.target.value);
                        setError("");
                      }}
                      placeholder="CARTIFY10"
                      aria-label="Coupon code"
                      className="h-9 bg-white font-mono text-[12px] uppercase"
                    />
                    <Button type="submit" size="sm" className="h-9 flex-none rounded-lg px-3">
                      Apply
                    </Button>
                  </form>
                )}
                {error && <p className="mt-2 text-[11px] font-medium text-destructive">{error}</p>}
                {!coupon && !error && (
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Try CARTIFY10 for 10% off your order.
                  </p>
                )}
              </div>

              <Button asChild className="mt-5 h-12 w-full rounded-full text-[13px] font-semibold">
                <Link to="/checkout">
                  Proceed to checkout
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Link
                to="/products"
                className="mt-3 block text-center text-[12px] font-medium text-muted-foreground hover:text-electric"
              >
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </SiteShell>
  );
}