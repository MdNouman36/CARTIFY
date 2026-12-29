import { useCallback, useEffect, useState } from "react";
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
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  IndianRupee,
  Loader2,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { AdminTable, PageHeader, Panel, StatCard, StatusPill } from "@/components/admin/AdminUI";
import { ADMIN_ORDERS, ADMIN_REVENUE, PRODUCTS, money } from "@/lib/catalog";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
  head: () => ({ meta: [{ title: "Admin overview — CARTIFY" }] }),
});

const lowStock = PRODUCTS.filter((product) => product.stock < 20).sort(
  (a, b) => a.stock - b.stock,
);

const CONNECTION_STATUS_STYLES = {
  Connected: "bg-emerald-500/15 text-emerald-300",
  "Not Configured": "bg-amber-500/15 text-amber-300",
  "Sync Failed": "bg-rose-500/15 text-rose-300",
  "Not Tested": "bg-sky-500/15 text-sky-300",
};

const CONNECTION_STATUS_ICONS = {
  Connected: CheckCircle2,
  "Not Configured": AlertCircle,
  "Sync Failed": AlertCircle,
  "Not Tested": Clock3,
};

function formatMarketplaceTime(value) {
  if (!value) return "Never";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

function MarketplaceStatusPill({ status }) {
  const Icon = CONNECTION_STATUS_ICONS[status] || AlertCircle;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${CONNECTION_STATUS_STYLES[status] || "bg-white/10 text-white/60"}`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}

function MarketplaceConnections() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState(null);
  const [message, setMessage] = useState(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/marketplace-status", {
        headers: { Accept: "application/json" },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to load marketplace status");
      setStatus(data);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to load marketplace status",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const runSync = async (dryRun) => {
    setAction(dryRun ? "dryRun" : "sync");
    setMessage(null);
    try {
      const response = await fetch("/api/marketplace-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ provider: "all", dryRun }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const failureDetails = (result.results || [])
          .filter((item) => item.status === "failed")
          .map((item) => `${item.provider}: ${item.error || "synchronization failed"}`)
          .join(" · ");
        if (!dryRun) await loadStatus();
        throw new Error(failureDetails || result.error || "Marketplace synchronization failed");
      }

      const details = (result.results || [])
        .map((item) => {
          if (item.status === "dry_run") return `${item.provider}: ${item.products} products found`;
          if (item.status === "skipped") return `${item.provider}: not configured`;
          if (item.status === "success") return `${item.provider}: ${item.products} records written`;
          return `${item.provider}: ${item.status}`;
        })
        .join(" · ");
      setMessage({
        type: dryRun ? "info" : "success",
        text: `${dryRun ? "Connection test complete" : "Marketplace sync complete"}${details ? ` — ${details}` : ""}`,
      });
      if (!dryRun) await loadStatus();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Marketplace synchronization failed",
      });
    } finally {
      setAction(null);
    }
  };

  const providers = status?.providers || [];

  return (
    <Panel className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-cyan" />
            <p className="font-heading text-[15px] font-bold tracking-tight">
              Marketplace connections
            </p>
          </div>
          <p className="mt-1 text-[11px] text-white/40">
            Credentials remain server-side. Connected means the last non-dry-run sync completed with authenticated requests.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white"
            disabled={Boolean(action)}
            onClick={() => runSync(true)}
          >
            {action === "dryRun" ? <Loader2 className="animate-spin" /> : <ShieldCheck />}
            Test connections
          </Button>
          <Button
            type="button"
            size="sm"
            className="bg-electric text-white hover:bg-electric/90"
            disabled={Boolean(action)}
            onClick={() => runSync(false)}
          >
            {action === "sync" ? <Loader2 className="animate-spin" /> : <RefreshCw />}
            Sync now
          </Button>
        </div>
      </div>

      {message && (
        <div
          className={`mt-4 rounded-xl border px-3 py-2.5 text-[12px] ${
            message.type === "error"
              ? "border-rose-400/20 bg-rose-500/10 text-rose-200"
              : message.type === "success"
                ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
                : "border-sky-400/20 bg-sky-500/10 text-sky-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {status?.stateError && (
        <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2.5 text-[12px] text-amber-200">
          {status.stateError}
        </div>
      )}

      {loading && !status ? (
        <div className="mt-6 flex items-center gap-2 text-[12px] text-white/50">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading connection status…
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {providers.map((provider) => (
              <div key={provider.provider} className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-semibold capitalize">{provider.provider}</p>
                    <p className="mt-1 text-[11px] text-white/40">
                      Last successful sync: {formatMarketplaceTime(provider.lastSuccessfulAt)}
                    </p>
                  </div>
                  <MarketplaceStatusPill status={provider.status} />
                </div>
                {provider.status === "Not Configured" && provider.missing?.length > 0 && (
                  <p className="mt-3 text-[11px] text-amber-200/80">
                    Missing: {provider.missing.join(", ")}
                  </p>
                )}
                {provider.status === "Not Tested" && (
                  <p className="mt-3 text-[11px] text-sky-200/80">
                    Credentials are present, but no successful sync has been recorded yet.
                  </p>
                )}
                {provider.status === "Sync Failed" && provider.lastError && (
                  <p className="mt-3 text-[11px] text-rose-200/80">{provider.lastError}</p>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-white/40">
            <span>Overall last successful sync: {formatMarketplaceTime(status?.lastSuccessfulAt)}</span>
            {loading && <span>Refreshing…</span>}
          </div>
        </>
      )}
    </Panel>
  );
}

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

      <MarketplaceConnections />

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
