import { cn } from "@/lib/utils";

export function Panel({ className, children }) {
  return (
    <div className={cn("rounded-2xl border border-white/10 bg-white/[0.03]", className)}>
      {children}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/40">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-[13px] text-white/50">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

export function StatCard({ label, value, note, icon: Icon, accent = false }) {
  return (
    <Panel className={cn("p-5", accent && "border-electric/40 bg-electric/10")}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">
          {label}
        </p>
        {Icon && (
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-cyan">
            <Icon className="h-4 w-4" strokeWidth={1.8} />
          </span>
        )}
      </div>
      <p className="mt-3 font-heading text-[26px] font-extrabold tracking-tight">{value}</p>
      {note && <p className="mt-1 text-[11px] text-white/45">{note}</p>}
    </Panel>
  );
}

const STATUS_STYLES = {
  Delivered: "bg-emerald-500/15 text-emerald-300",
  Shipped: "bg-sky-500/15 text-sky-300",
  Processing: "bg-amber-500/15 text-amber-300",
  Cancelled: "bg-rose-500/15 text-rose-300",
};

export function StatusPill({ status }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em]",
        STATUS_STYLES[status] ?? "bg-white/10 text-white/60",
      )}
    >
      {status}
    </span>
  );
}

export function AdminTable({ head, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead>
          <tr className="border-b border-white/10">
            {head.map((label) => (
              <th
                key={label}
                className="whitespace-nowrap px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">{children}</tbody>
      </table>
    </div>
  );
}