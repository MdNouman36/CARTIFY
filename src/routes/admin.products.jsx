import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Package, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminTable, PageHeader, Panel } from "@/components/admin/AdminUI";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Image } from "@/components/ui/image";
import { CATEGORIES, PRODUCTS, categoryName, money } from "@/lib/catalog";

export const Route = createFileRoute("/admin/products")({
  component: AdminProducts,
  head: () => ({ meta: [{ title: "Manage products — CARTIFY" }] }),
});

const BLANK = { name: "", category: "audio", price: "", stock: "" };

function AdminProducts() {
  const [items, setItems] = useState(PRODUCTS);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(BLANK);

  const addProduct = (event) => {
    event.preventDefault();
    if (draft.name.trim().length < 2 || !draft.price) {
      toast.error("Add a product name and a price.");
      return;
    }
    setItems((prev) => [
      {
        id: `new-${Date.now()}`,
        name: draft.name.trim(),
        category: draft.category,
        price: Number(draft.price),
        compareAt: null,
        rating: 0,
        reviews: 0,
        stock: Number(draft.stock) || 0,
        image: null,
      },
      ...prev,
    ]);
    toast.success(`${draft.name.trim()} added to the catalogue`);
    setDraft(BLANK);
    setOpen(false);
  };

  const remove = (id, name) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    toast.success(`${name} removed`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description={`${items.length} products live across ${CATEGORIES.length} categories.`}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-full bg-electric text-white hover:bg-electric/90">
                <Plus className="mr-1.5 h-4 w-4" />
                Add product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add a product</DialogTitle>
                <DialogDescription>
                  New products appear in the catalogue immediately.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={addProduct} className="space-y-3">
                <Input
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  placeholder="Product name"
                  aria-label="Product name"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={draft.category}
                    onChange={(event) => setDraft({ ...draft, category: event.target.value })}
                    aria-label="Category"
                    className="h-10 rounded-lg border border-input bg-white px-3 text-sm"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  <Input
                    value={draft.price}
                    onChange={(event) => setDraft({ ...draft, price: event.target.value })}
                    placeholder="Price ₹"
                    inputMode="numeric"
                    aria-label="Price"
                  />
                </div>
                <Input
                  value={draft.stock}
                  onChange={(event) => setDraft({ ...draft, stock: event.target.value })}
                  placeholder="Stock quantity"
                  inputMode="numeric"
                  aria-label="Stock quantity"
                />
                <Button type="submit" className="w-full rounded-full">
                  Save product
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <Panel>
        <AdminTable head={["Product", "Category", "Price", "Stock", ""]}>
          {items.map((product) => (
            <tr key={product.id} className="text-white/70">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 flex-none place-items-center overflow-hidden rounded-lg bg-white/5">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package className="h-4 w-4 text-white/40" />
                    )}
                  </div>
                  <span className="font-medium text-white">{product.name}</span>
                </div>
              </td>
              <td className="px-4 py-3">{categoryName(product.category)}</td>
              <td className="px-4 py-3 font-semibold text-white">{money(product.price)}</td>
              <td className="px-4 py-3">
                <span
                  className={
                    product.stock < 20 ? "font-semibold text-amber-300" : "text-white/60"
                  }
                >
                  {product.stock}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => remove(product.id, product.name)}
                  aria-label={`Delete ${product.name}`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-white/40 transition hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </AdminTable>
      </Panel>
    </div>
  );
}