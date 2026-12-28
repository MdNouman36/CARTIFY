import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, MapPin, Truck } from "lucide-react";
import { DEMO_ORDERS, TRACKING_STEPS, money } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/account/tracking")({
  component: TrackingPage,
  head: () => ({ meta: [{ title: "Track your order — CARTIFY" }] }),
});

const STATUS_STEP = {
  Processing: 1,
  Packed: 1,
  Shipped: 2,
  "Out for delivery": 3,
  Delivered: 4,
  Cancelled: 0,
};

function TrackingPage() {
  const { orders } = useStore();
  const all = [...orders, ...DEMO_ORDERS];
  const [selected, setSelected] = useState(all[0]?.id ?? "");
  const order = all.find((item) => item.id === selected) ?? all[0];

  if (!order) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-secondary/30 px-6 py-16 text-center">
        <Truck className="mx-auto h-8 w-8 text-muted-foreground" strokeWidth={1.6} />
        <p className="mt-4 font-heading text-lg font-semibold">Nothing to track yet</p>
        <p className="mx-auto mt-1.5 max-w-xs text-sm text-muted-foreground">
          Place an order and its journey will appear here.
        </p>
      </div>
    );
  }

  const currentStep = STATUS_STEP[order.status] ?? 1;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-bold tracking-tight">Track an order</h2>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Pick an order to see where it is right now.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {all.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item.id)}
            aria-pressed={item.id === order.id}
            className={cn(
              "rounded-full border px-3.5 py-1.5 font-mono text-[12px] transition",
              item.id === order.id
                ? "border-electric bg-electric/5 font-semibold text-electric"
                : "border-border text-foreground/60 hover:border-foreground/30",
            )}
          >
            {item.id}
          </button>
        ))}
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[13px] font-semibold text-navy">{order.id}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Placed on {order.date} · {order.items.length}{" "}
              {order.items.length === 1 ? "item" : "items"} · {money(order.total)}
            </p>
          </div>
          <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-navy">
            {order.status}
          </span>
        </div>

        <div className="mt-6 rounded-2xl bg-secondary/50 p-4">
          <p className="flex items-center gap-2 text-[12px] font-semibold text-navy">
            <MapPin className="h-3.5 w-3.5 text-electric" />
            Delivering to {order.address ?? "402, Sea Breeze Residency, Bandra West, Mumbai 400050"}
          </p>
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            Estimated arrival: {order.status === "Delivered" ? "Delivered" : "in 2–3 days"} ·
            Standard delivery
          </p>
        </div>

        <ol className="mt-6 space-y-0">
          {TRACKING_STEPS.map((step, index) => {
            const done = index <= currentStep;
            const active = index === currentStep;
            return (
              <li key={step.key} className="flex gap-3.5">
                <div className="flex flex-col items-center">
                  <span
                    className={cn(
                      "grid h-7 w-7 flex-none place-items-center rounded-full border-2 transition-colors",
                      done
                        ? "border-electric bg-electric text-white"
                        : "border-border bg-white text-muted-foreground",
                    )}
                  >
                    {done ? (
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    )}
                  </span>
                  {index < TRACKING_STEPS.length - 1 && (
                    <span
                      className={cn(
                        "my-1 w-0.5 flex-1",
                        index < currentStep ? "bg-electric" : "bg-border",
                      )}
                    />
                  )}
                </div>
                <div className={cn("pb-6", index === TRACKING_STEPS.length - 1 && "pb-0")}>
                  <p
                    className={cn(
                      "text-[13px] font-semibold",
                      active ? "text-electric" : done ? "text-navy" : "text-muted-foreground",
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{step.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}