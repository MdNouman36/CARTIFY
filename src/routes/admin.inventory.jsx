import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PackagePlus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panel } from "@/components/admin/AdminUI";
import { Button } from "@/components/ui/button";
import { PRODUCTS, categoryName } from "@/lib/catalog";

export const Route = createFileRoute("/admin/inventory")({
  component: AdminInventory,
  head: () => ({ meta: [{ title: "Inventory — CARTIFY" }] }),
});

function AdminInventory() {
  const [items, setItems] = useState(PRODUCTS);
  const [onlyLow, setOnlyLow] = useState(false);

  const restock = (id, name) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stock: item.stock + 25 } : item)),
    );
    toast.success(`25 units added to ${name}`);
  };

  const visible = onlyLow ? items.filter((item) => item.stock < 20) : items;
  const sorted = [...visible].sort((a, b) => a.stock - b.stock);
  const totalUnits = items.reduce((sum, item) => sum + item.stock, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Warehouse"
        title="Inventory"
        description={`${totalUnits.toLocaleString("en-IN")} units in stock · ${
          items.filter((item) => item.stock < 20).length
        } products running low.`}
        actions={
          <Button
            variant="outline"
            onClick={() => setOnlyLow((value) => !value)}
            className="rounded-full border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            {onlyLow ? "Show all stock" : "Show low stock only"}
          </Button>
        }
      />

      <Panel className="divide-y divide-white/5">
        {sorted.map((product) => {
          const level = Math.min(100, Math.round((product.stock / 120) * 100));
          const low = product.stock < 20;
          return (
            <div
              key={product.id}
              className="flex flex-wrap items-center gap-4 px-5 py-3.5 sm:flex-nowrap"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-white">{product.name}</p>
                <p className="text-[11px] text-white/40">{categoryName(product.category)}</p>
              </div>
              <div className="hidden w-40 sm:block">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={
                      low
                        ? "h-full rounded-full bg-amber-400"
                        : "h-full rounded-full bg-gradient-to-r from-electric to-cyan"
                    }
                    style={{ width: `${Math.max(4, level)}%` }}
                  />
                </div>
              </div>
              <span
                className={`w-20 text-right text-[12px] font-semibold ${
                  low ? "text-amber-300" : "text-white/60"
                }`}
              >
                {product.stock} units
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => restock(product.id, product.name)}
                className="rounded-full border-white/15 bg-transparent text-[11px] text-white hover:bg-white/10 hover:text-white"
              >
                <PackagePlus className="mr-1.5 h-3.5 w-3.5" />
                Restock +25
              </Button>
            </div>
          );
        })}
      </Panel>
    </div>
  );
}