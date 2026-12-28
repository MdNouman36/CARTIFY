import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Ticket } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panel } from "@/components/admin/AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ADMIN_COUPONS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/coupons")({
  component: AdminCoupons,
  head: () => ({ meta: [{ title: "Coupons — CARTIFY" }] }),
});

function AdminCoupons() {
  const [coupons, setCoupons] = useState(ADMIN_COUPONS);
  const [draft, setDraft] = useState({ code: "", percent: "" });

  const toggle = (code) => {
    setCoupons((prev) =>
      prev.map((coupon) =>
        coupon.code === code ? { ...coupon, active: !coupon.active } : coupon,
      ),
    );
    toast.success(`${code} updated`);
  };

  const create = (event) => {
    event.preventDefault();
    const code = draft.code.trim().toUpperCase();
    const percent = Number(draft.percent);
    if (code.length < 3 || !percent || percent > 90) {
      toast.error("Enter a code of 3+ characters and a discount under 90%.");
      return;
    }
    setCoupons((prev) => [
      { code, percent, uses: 0, limit: 500, active: true, expires: "2027-12-31" },
      ...prev,
    ]);
    toast.success(`${code} created`);
    setDraft({ code: "", percent: "" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Promotions"
        title="Coupons"
        description="Discount codes shoppers can apply in the cart."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-3 sm:grid-cols-2">
          {coupons.map((coupon) => {
            const used = Math.round((coupon.uses / coupon.limit) * 100);
            return (
              <Panel key={coupon.code} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[14px] font-bold tracking-wide text-white">
                      {coupon.code}
                    </p>
                    <p className="mt-1 text-[11px] text-white/40">
                      {coupon.percent}% off · expires {coupon.expires}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggle(coupon.code)}
                    aria-pressed={coupon.active}
                    aria-label={`Toggle ${coupon.code}`}
                    className={cn(
                      "relative h-6 w-11 flex-none rounded-full transition-colors",
                      coupon.active ? "bg-electric" : "bg-white/15",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform",
                        coupon.active ? "translate-x-[22px]" : "translate-x-0.5",
                      )}
                    />
                  </button>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[10px] text-white/40">
                    <span>
                      {coupon.uses} / {coupon.limit} used
                    </span>
                    <span>{used}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-electric to-cyan"
                      style={{ width: `${Math.min(100, used)}%` }}
                    />
                  </div>
                </div>
                <p
                  className={cn(
                    "mt-3 text-[10px] font-semibold uppercase tracking-[0.12em]",
                    coupon.active ? "text-emerald-300" : "text-white/30",
                  )}
                >
                  {coupon.active ? "Active" : "Paused"}
                </p>
              </Panel>
            );
          })}
        </div>

        <Panel className="h-fit p-5">
          <p className="flex items-center gap-2 font-heading text-[15px] font-bold tracking-tight">
            <Ticket className="h-4 w-4 text-cyan" />
            New coupon
          </p>
          <form onSubmit={create} className="mt-4 space-y-3">
            <Input
              value={draft.code}
              onChange={(event) => setDraft({ ...draft, code: event.target.value })}
              placeholder="SUMMER20"
              aria-label="Coupon code"
              className="border-white/15 bg-white/5 font-mono uppercase text-white placeholder:text-white/30"
            />
            <Input
              value={draft.percent}
              onChange={(event) => setDraft({ ...draft, percent: event.target.value })}
              placeholder="Discount %"
              inputMode="numeric"
              aria-label="Discount percent"
              className="border-white/15 bg-white/5 text-white placeholder:text-white/30"
            />
            <Button type="submit" className="w-full rounded-full bg-electric hover:bg-electric/90">
              <Plus className="mr-1.5 h-4 w-4" />
              Create coupon
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}