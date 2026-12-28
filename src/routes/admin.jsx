import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  Boxes,
  LayoutDashboard,
  Package,
  ShoppingBag,
  ShoppingCart,
  Tags,
  Ticket,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
  head: () => ({ meta: [{ title: "Admin — CARTIFY" }] }),
});

const NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/inventory", label: "Inventory", icon: Boxes },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket },
];

function AdminLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const active = (item) =>
    item.exact ? pathname === item.to : pathname.startsWith(item.to);

  return (
    <div className="min-h-screen bg-[#070d1c] text-white">
      <div className="mx-auto flex w-full max-w-[1500px]">
        <aside className="sticky top-0 hidden h-screen w-60 flex-none flex-col border-r border-white/10 px-4 py-6 lg:flex">
          <Link to="/" className="flex items-center gap-2.5 px-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyan text-white">
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-heading text-[16px] font-extrabold tracking-[0.16em]">
                CARTIFY
              </span>
              <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.24em] text-white/40">
                Admin console
              </span>
            </span>
          </Link>

          <nav className="mt-8 flex flex-1 flex-col gap-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors",
                    active(item)
                      ? "bg-electric text-white"
                      : "text-white/60 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            to="/"
            className="mt-4 flex items-center gap-2 rounded-lg px-3 py-2.5 text-[12px] text-white/50 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to storefront
          </Link>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070d1c]/90 backdrop-blur">
            <div className="flex h-16 items-center justify-between gap-4 px-5 sm:px-8">
              <div className="flex items-center gap-2.5 lg:hidden">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-electric to-cyan">
                  <ShoppingBag className="h-4 w-4" strokeWidth={2.2} />
                </span>
                <span className="font-heading text-sm font-extrabold tracking-[0.16em]">
                  CARTIFY
                </span>
              </div>
              <p className="hidden text-[12px] text-white/40 lg:block">
                Tuesday, 14 December 2026 · All systems operational
              </p>
              <div className="flex items-center gap-3">
                <Link
                  to="/"
                  className="hidden rounded-full border border-white/15 px-3.5 py-1.5 text-[11px] font-medium text-white/70 transition hover:border-white/40 hover:text-white sm:block"
                >
                  View store
                </Link>
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-electric text-[11px] font-bold">
                    AM
                  </span>
                  <div className="hidden leading-tight sm:block">
                    <p className="text-[12px] font-semibold">Aarav Mehta</p>
                    <p className="text-[10px] text-white/40">Store admin</p>
                  </div>
                </div>
              </div>
            </div>

            <nav className="scrollbar-none flex gap-1 overflow-x-auto px-4 pb-3 lg:hidden">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-medium",
                    active(item) ? "bg-electric text-white" : "bg-white/5 text-white/60",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>

          <main className="px-5 py-6 sm:px-8 sm:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}