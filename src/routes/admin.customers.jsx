import { createFileRoute } from "@tanstack/react-router";
import { AdminTable, PageHeader, Panel } from "@/components/admin/AdminUI";
import { ADMIN_CUSTOMERS, money } from "@/lib/catalog";

export const Route = createFileRoute("/admin/customers")({
  component: AdminCustomers,
  head: () => ({ meta: [{ title: "Customers — CARTIFY" }] }),
});

const TIER_STYLES = {
  Platinum: "bg-electric/20 text-cyan",
  Gold: "bg-amber-500/15 text-amber-300",
  Silver: "bg-white/10 text-white/60",
  Member: "bg-white/5 text-white/40",
};

function AdminCustomers() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Audience"
        title="Customers"
        description="Everyone who has ordered from CARTIFY, ranked by lifetime value."
      />

      <Panel>
        <AdminTable head={["Customer", "Orders", "Lifetime spend", "Joined", "Tier"]}>
          {ADMIN_CUSTOMERS.map((customer) => (
            <tr key={customer.email} className="text-white/70">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white/10 text-[11px] font-bold text-white">
                    {customer.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">{customer.name}</p>
                    <p className="truncate text-[11px] text-white/40">{customer.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">{customer.orders}</td>
              <td className="px-4 py-3 font-semibold text-white">{money(customer.spent)}</td>
              <td className="px-4 py-3 text-white/40">{customer.joined}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                    TIER_STYLES[customer.tier] ?? "bg-white/10 text-white/60"
                  }`}
                >
                  {customer.tier}
                </span>
              </td>
            </tr>
          ))}
        </AdminTable>
      </Panel>
    </div>
  );
}