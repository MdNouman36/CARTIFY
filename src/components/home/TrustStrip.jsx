import { Headphones, RefreshCcw, ShieldCheck, Truck } from "lucide-react";

const ITEMS = [
  { icon: Truck, title: "Free 2-day delivery", copy: "On every order over ₹999" },
  { icon: RefreshCcw, title: "7-day returns", copy: "No questions, prepaid pickup" },
  { icon: ShieldCheck, title: "Secure checkout", copy: "UPI, cards & cash on delivery" },
  { icon: Headphones, title: "Real people, 24/7", copy: "Average reply under 4 minutes" },
];

export default function TrustStrip() {
  return (
    <section className="border-b border-border/70 bg-white">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-5 py-6 lg:grid-cols-4">
        {ITEMS.map(({ icon: Icon, title, copy }) => (
          <div key={title} className="flex items-start gap-3">
            <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-secondary text-electric">
              <Icon className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-[13px] font-semibold tracking-tight">{title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{copy}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}