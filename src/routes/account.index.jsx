import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEMO_ORDERS, money } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/account/")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "My profile — CARTIFY" }] }),
});

function ProfilePage() {
  const { user, updateUser, wishlist, orders } = useStore();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
    city: user?.city ?? "",
    zip: user?.zip ?? "",
  });

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const save = (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    updateUser(form);
    toast.success("Profile updated");
  };

  const allOrders = [...orders, ...DEMO_ORDERS];
  const spend = allOrders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Orders placed", value: allOrders.length },
          { label: "Lifetime spend", value: money(spend) },
          { label: "Saved items", value: wishlist.length },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border/70 bg-white p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {stat.label}
            </p>
            <p className="mt-2 font-heading text-xl font-extrabold tracking-tight text-navy">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <form
        onSubmit={save}
        className="rounded-3xl border border-border/70 bg-white p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-base font-bold tracking-tight">Profile information</h2>
          <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Member since {user?.joined ?? "2024"}
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <span className="field-label">Full name</span>
            <Input value={form.name} onChange={set("name")} aria-label="Full name" className="h-11" />
          </div>
          <div>
            <span className="field-label">Email</span>
            <Input
              value={form.email}
              onChange={set("email")}
              aria-label="Email"
              type="email"
              className="h-11"
            />
          </div>
          <div>
            <span className="field-label">Mobile</span>
            <Input value={form.phone} onChange={set("phone")} aria-label="Mobile" className="h-11" />
          </div>
          <div>
            <span className="field-label">PIN code</span>
            <Input value={form.zip} onChange={set("zip")} aria-label="PIN code" className="h-11" />
          </div>
          <div className="sm:col-span-2">
            <span className="field-label">Delivery address</span>
            <Input
              value={form.address}
              onChange={set("address")}
              aria-label="Delivery address"
              className="h-11"
            />
          </div>
          <div>
            <span className="field-label">City</span>
            <Input value={form.city} onChange={set("city")} aria-label="City" className="h-11" />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button type="submit" className="rounded-full px-6">
            Save changes
          </Button>
          <p className="text-[11px] text-muted-foreground">
            Saved to this browser only — no server is connected yet.
          </p>
        </div>
      </form>
    </div>
  );
}