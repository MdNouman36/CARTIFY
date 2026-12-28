import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { AdminTable, PageHeader, Panel, StatusPill } from "@/components/admin/AdminUI";
import { ADMIN_ORDERS, money } from "@/lib/catalog";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrders,
  head: () => ({ meta: [{ title: "Manage orders — CARTIFY" }] }),
});

const STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

function AdminOrders() {
  const [orders, setOrders] = useState(ADMIN_ORDERS);

  const updateStatus = (id, status) => {
    setOrders((prev) => prev.map((order) => (order.id === id ? { ...order, status } : order)));
    toast.success(`${id} marked ${status.toLowerCase()}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fulfilment"
        title="Orders"
        description={`${orders.length} orders in the current view · update status inline.`}
      />

      <Panel>
        <AdminTable head={["Order", "Customer", "Date", "Items", "Payment", "Total", "Status"]}>
          {orders.map((order) => (
            <tr key={order.id} className="text-white/70">
              <td className="px-4 py-3 font-mono text-[12px] text-white">{order.id}</td>
              <td className="px-4 py-3">{order.customer}</td>
              <td className="px-4 py-3 text-white/40">{order.date}</td>
              <td className="px-4 py-3">{order.items}</td>
              <td className="px-4 py-3 text-white/50">{order.payment}</td>
              <td className="px-4 py-3 font-semibold text-white">{money(order.total)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <StatusPill status={order.status} />
                  <select
                    value={order.status}
                    onChange={(event) => updateStatus(order.id, event.target.value)}
                    aria-label={`Update status for ${order.id}`}
                    className="h-7 rounded-md border border-white/15 bg-[#0b1428] px-1.5 text-[11px] text-white/70 outline-none"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      </Panel>
    </div>
  );
}