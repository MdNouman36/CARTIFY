import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { DEMO_ORDERS, money } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/account/orders")({
  component: OrdersPage,
  head: () => ({ meta: [{ title: "Order history — CARTIFY" }] }),
});

const STATUS_STYLES = {
  Delivered: "bg-emerald-50 text-emerald-700",
  Shipped: "bg-sky-50 text-sky-700",
  Processing: "bg-amber-50 text-amber-700",
  Cancelled: "bg-rose-50 text-rose-700",
};

function OrdersPage() {
  const { orders } = useStore();
  const all = [...orders, ...DEMO_ORDERS];

  if (all.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-secondary/30 px-6 py-16 text-center">
        <Package className="mx-auto h-8 w-8 text-muted-foreground" strokeWidth={1.6} />
        <p className="mt-4 font-heading text-lg font-semibold">No orders yet</p>
        <p className="mx-auto mt-1.5 max-w-xs text-sm text-muted-foreground">
          When you place an order it will show up here with tracking details.
        </p>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/products">Start shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-heading text-xl font-bold tracking-tight">Order history</h2>
        <p className="text-[12px] text-muted-foreground">{all.length} orders</p>
      </div>

      {all.map((order) => (
        <div key={order.id} className="rounded-3xl border border-border/70 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[13px] font-semibold text-navy">{order.id}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Placed on {order.date} · {order.items.length}{" "}
                {order.items.length === 1 ? "item" : "items"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em]",
                  STATUS_STYLES[order.status] ?? "bg-secondary text-muted-foreground",
                )}
              >
                {order.status}
              </span>
              <p className="font-heading text-base font-bold text-electric">{money(order.total)}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {order.items.map((item) => (
              <div key={`${order.id}-${item.id}`} className="flex items-center gap-2.5">
                <div className="h-12 w-12 overflow-hidden rounded-lg bg-secondary/60">
                  <Image src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
                <div className="max-w-[160px]">
                  <p className="truncate text-[12px] font-medium">{item.name}</p>
                  <p className="text-[11px] text-muted-foreground">Qty {item.qty}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-3 border-t border-border/70 pt-4">
            <Link
              to="/account/tracking"
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-electric hover:underline"
            >
              Track order
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/products"
              className="text-[12px] font-medium text-muted-foreground hover:text-navy"
            >
              Buy again
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}