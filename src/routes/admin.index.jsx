import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { IndianRupee, Package, ShoppingCart, TrendingUp, Users } from "lucide-react";
import { AdminTable, PageHeader, Panel, StatCard, StatusPill } from "@/components/admin/AdminUI";
import { ADMIN_ORDERS, ADMIN_REVENUE, PRODUCTS, money } from "@/lib/catalog";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
  head: () => ({ meta: [{ title: "Admin overview — CARTIFY" }] }),
});

const lowStock = PRODUCTS.filter((product) => product.stock < 20).sort(
  (a, b) => a.stock - b.stock,
);

function AdminOverview() {
  const current = ADMIN_REVENUE[ADMIN_REVENUE.length - 1];
  const previous = ADMIN_REVENUE[ADMIN_REVENUE.length - 2];
  const growth = Math.round(((current.revenue - previous.revenue) / previous.revenue) * 100);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="December 2026"
        title="Sales overview"
        description="Revenue, orders and stock health across the CARTIFY storefront."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue this month"
          value={money(current.revenue)}
          note={`${growth > 0 ? "+" : ""}${growth}% vs last month`}
          icon={IndianRupee}
          accent
        />
        <StatCard
          label="Orders"
          value={current.orders.toLocaleString("en-IN")}
          note="42 awaiting dispatch"
          icon={ShoppingCart}
        />
        <StatCard label="Total customers" value="1,284" note="186 new this month" icon={Users} />
        <StatCard
          label="Products live"
          value={PRODUCTS.length}
          note={`${lowStock.length} need restocking`}
          icon={Package}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <Panel className="p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-heading text-[15px] font-bold tracking-tight">
                Revenue trend
              </p>
              <p className="mt-0.5 text-[11px] text-white/40">Last 12 months, net of returns</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-300">
              <TrendingUp className="h-3 w-3" />
              {growth}% growth
            </span>
          </div>

          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ADMIN_REVENUE} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0047FF" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#0047FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(value) => `${Math.round(value / 100000)}L`}
                  tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [money(value), "Revenue"]}
                  contentStyle={{
                    background: "#0A1128",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 12,
                    fontSize: 12,
                    color: "#fff",
                  }}
                  labelStyle={{ color: "rgba(255,255,255,0.6)" }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#00D1FF"
                  strokeWidth={2}
                  fill="url(#revenueFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="p-5">
          <p className="font-heading text-[15px] font-bold tracking-tight">Low stock</p>
          <p className="mt-0.5 text-[11px] text-white/40">Under 20 units left</p>
          <ul className="mt-4 space-y-3">
            {lowStock.slice(0, 6).map((product) => (
              <li key={product.id} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-medium">{product.name}</p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-electric to-cyan"
                      style={{ width: `${Math.min(100, (product.stock / 20) * 100)}%` }}
                    />
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-white/50">
                  {product.stock} left
                </span>
              </li>
            ))}
          </ul>
          <Link
            to="/admin/inventory"
            className="mt-5 inline-flex text-[12px] font-semibold text-cyan hover:underline"
          >
            Open inventory
          </Link>
        </Panel>
      </div>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <p className="font-heading text-[15px] font-bold tracking-tight">Recent orders</p>
          <Link to="/admin/orders" className="text-[12px] font-semibold text-cyan hover:underline">
            View all orders
          </Link>
        </div>
        <AdminTable head={["Order", "Customer", "Date", "Total", "Status"]}>
          {ADMIN_ORDERS.slice(0, 5).map((order) => (
            <tr key={order.id} className="text-white/70">
              <td className="px-4 py-3 font-mono text-[12px] text-white">{order.id}</td>
              <td className="px-4 py-3">{order.customer}</td>
              <td className="px-4 py-3 text-white/40">{order.date}</td>
              <td className="px-4 py-3 font-semibold text-white">{money(order.total)}</td>
              <td className="px-4 py-3">
                <StatusPill status={order.status} />
              </td>
            </tr>
          ))}
        </AdminTable>
      </Panel>
    </div>
  );
}