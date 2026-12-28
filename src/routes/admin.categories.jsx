import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Tags } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panel } from "@/components/admin/AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";

export const Route = createFileRoute("/admin/categories")({
  component: AdminCategories,
  head: () => ({ meta: [{ title: "Manage categories — CARTIFY" }] }),
});

function AdminCategories() {
  const [items, setItems] = useState(CATEGORIES);
  const [name, setName] = useState("");

  const add = (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      toast.error("Enter a category name.");
      return;
    }
    setItems((prev) => [
      ...prev,
      { slug: trimmed.toLowerCase().replace(/\s+/g, "-"), name: trimmed, blurb: "New collection" },
    ]);
    toast.success(`${trimmed} category added`);
    setName("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Categories"
        description="Group products so shoppers can browse by what they need."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Panel className="p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((category) => {
              const count = PRODUCTS.filter((p) => p.category === category.slug).length;
              return (
                <div
                  key={category.slug}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5"
                >
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-white/10 text-cyan">
                    <Tags className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{category.name}</p>
                    <p className="truncate text-[11px] text-white/40">{category.blurb}</p>
                  </div>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/60">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel className="h-fit p-5">
          <p className="font-heading text-[15px] font-bold tracking-tight">New category</p>
          <p className="mt-0.5 text-[11px] text-white/40">
            Appears in the storefront navigation immediately.
          </p>
          <form onSubmit={add} className="mt-4 space-y-3">
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Kitchen"
              aria-label="Category name"
              className="border-white/15 bg-white/5 text-white placeholder:text-white/30"
            />
            <Button type="submit" className="w-full rounded-full bg-electric hover:bg-electric/90">
              <Plus className="mr-1.5 h-4 w-4" />
              Add category
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}