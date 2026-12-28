import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Banknote,
  CreditCard,
  Landmark,
  Lock,
  ShoppingBag,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Image } from "@/components/ui/image";
import { money } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
  head: () => ({ meta: [{ title: "Checkout — CARTIFY" }] }),
});

const STATES = [
  "Maharashtra",
  "Delhi",
  "Karnataka",
  "Tamil Nadu",
  "Telangana",
  "Gujarat",
  "West Bengal",
  "Rajasthan",
  "Kerala",
  "Uttar Pradesh",
  "Punjab",
  "Haryana",
];

const PAYMENTS = [
  { id: "upi", label: "UPI", hint: "GPay · PhonePe · Paytm", icon: Smartphone },
  { id: "card", label: "Card", hint: "Visa · Mastercard · RuPay", icon: CreditCard },
  { id: "netbanking", label: "Net banking", hint: "All major banks", icon: Landmark },
  { id: "cod", label: "Cash on delivery", hint: "Pay at your door", icon: Banknote },
];

const EMPTY = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  cardNumber: "",
  cardExpiry: "",
  cardCvv: "",
};

function Field({ label, error, className, children }) {
  return (
    <div className={className}>
      <span className="field-label">{label}</span>
      {children}
      {error && <p className="mt-1 text-[11px] font-medium text-destructive">{error}</p>}
    </div>
  );
}

function CheckoutPage() {
  const { cartLines, subtotal, discount, shipping, total, coupon, placeOrder, user, signIn } =
    useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    ...EMPTY,
    fullName: user?.name ?? "",
    email: user?.email ?? "",
  });
  const [payment, setPayment] = useState("upi");
  const [errors, setErrors] = useState({});

  const set = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (form.fullName.trim().length < 2) next.fullName = "Enter your full name.";
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g, "")))
      next.phone = "Enter a 10-digit mobile number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email.";
    if (form.address.trim().length < 6) next.address = "Enter your street address.";
    if (!form.city.trim()) next.city = "Enter your city.";
    if (!form.state) next.state = "Select your state.";
    if (!/^\d{6}$/.test(form.pincode)) next.pincode = "Enter a 6-digit PIN code.";
    if (payment === "card") {
      if (form.cardNumber.replace(/\s/g, "").length < 12)
        next.cardNumber = "Enter a valid card number.";
      if (!/^\d{2}\/\d{2}$/.test(form.cardExpiry)) next.cardExpiry = "Use MM/YY.";
      if (form.cardCvv.length < 3) next.cardCvv = "3 digits.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error("Please check the highlighted fields.");
      return;
    }

    const order = placeOrder({
      address: `${form.address}, ${form.city}, ${form.state} ${form.pincode}`,
      payment: PAYMENTS.find((item) => item.id === payment)?.label ?? "UPI",
    });
    if (!user) signIn({ name: form.fullName, email: form.email });
    toast.success(`Order ${order.id} placed — thank you!`);
    navigate({ to: "/account/orders" });
  };

  if (cartLines.length === 0) {
    return (
      <SiteShell>
        <div className="container-page py-20 text-center sm:py-28">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-secondary text-electric">
            <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
          </span>
          <h1 className="mt-6 font-heading text-2xl font-bold tracking-tight">
            Nothing to check out yet
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Add a few products to your cart and come back to complete your order.
          </p>
          <Button asChild className="mt-7 rounded-full px-7">
            <Link to="/products">
              Browse products
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <div className="container-page py-8 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Checkout</p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight">
              Delivery & payment
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
            <Lock className="h-3 w-3" /> Prototype — no payment is processed
          </span>
        </div>

        <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-10">
          <div className="space-y-5">
            <section className="rounded-3xl border border-border/70 bg-white p-5 sm:p-6">
              <h2 className="font-heading text-base font-bold tracking-tight">
                1 · Contact details
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={errors.fullName}>
                  <Input
                    value={form.fullName}
                    onChange={set("fullName")}
                    aria-label="Full name"
                    placeholder="Aarav Mehta"
                    className="h-11"
                  />
                </Field>
                <Field label="Mobile number" error={errors.phone}>
                  <Input
                    value={form.phone}
                    onChange={set("phone")}
                    aria-label="Mobile number"
                    placeholder="98200 44112"
                    inputMode="numeric"
                    className="h-11"
                  />
                </Field>
                <Field label="Email" error={errors.email} className="sm:col-span-2">
                  <Input
                    value={form.email}
                    onChange={set("email")}
                    aria-label="Email"
                    placeholder="you@example.com"
                    className="h-11"
                  />
                </Field>
              </div>
            </section>

            <section className="rounded-3xl border border-border/70 bg-white p-5 sm:p-6">
              <h2 className="font-heading text-base font-bold tracking-tight">
                2 · Delivery address
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Street address" error={errors.address} className="sm:col-span-2">
                  <Input
                    value={form.address}
                    onChange={set("address")}
                    aria-label="Street address"
                    placeholder="Flat, building, street, area"
                    className="h-11"
                  />
                </Field>
                <Field label="City" error={errors.city}>
                  <Input
                    value={form.city}
                    onChange={set("city")}
                    aria-label="City"
                    placeholder="Mumbai"
                    className="h-11"
                  />
                </Field>
                <Field label="State" error={errors.state}>
                  <select
                    value={form.state}
                    onChange={set("state")}
                    aria-label="State"
                    className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-electric"
                  >
                    <option value="">Select state</option>
                    {STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="PIN code" error={errors.pincode}>
                  <Input
                    value={form.pincode}
                    onChange={set("pincode")}
                    aria-label="PIN code"
                    placeholder="400050"
                    inputMode="numeric"
                    className="h-11"
                  />
                </Field>
              </div>
            </section>

            <section className="rounded-3xl border border-border/70 bg-white p-5 sm:p-6">
              <h2 className="font-heading text-base font-bold tracking-tight">
                3 · Payment method
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {PAYMENTS.map(({ id, label, hint, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPayment(id)}
                    aria-pressed={payment === id}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border p-3.5 text-left transition",
                      payment === id
                        ? "border-electric bg-electric/5 ring-1 ring-electric"
                        : "border-border hover:border-foreground/25",
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-9 w-9 flex-none place-items-center rounded-full",
                        payment === id ? "bg-electric text-white" : "bg-secondary text-navy",
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-navy">{label}</span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {hint}
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              {payment === "card" && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Card number" error={errors.cardNumber} className="sm:col-span-2">
                    <Input
                      value={form.cardNumber}
                      onChange={set("cardNumber")}
                      aria-label="Card number"
                      placeholder="4111 1111 1111 1111"
                      className="h-11 font-mono"
                    />
                  </Field>
                  <Field label="Expiry" error={errors.cardExpiry}>
                    <Input
                      value={form.cardExpiry}
                      onChange={set("cardExpiry")}
                      aria-label="Card expiry"
                      placeholder="MM/YY"
                      className="h-11 font-mono"
                    />
                  </Field>
                  <Field label="CVV" error={errors.cardCvv}>
                    <Input
                      value={form.cardCvv}
                      onChange={set("cardCvv")}
                      aria-label="CVV"
                      placeholder="123"
                      className="h-11 font-mono"
                    />
                  </Field>
                </div>
              )}

              {payment === "upi" && (
                <p className="mt-4 rounded-xl bg-secondary/60 p-3 text-[12px] text-muted-foreground">
                  You&apos;ll be shown a UPI collect request for{" "}
                  <span className="font-semibold text-navy">{money(total)}</span> after placing
                  the order.
                </p>
              )}
              {payment === "cod" && (
                <p className="mt-4 rounded-xl bg-secondary/60 p-3 text-[12px] text-muted-foreground">
                  Keep {money(total)} ready. Cash on delivery adds no extra fee.
                </p>
              )}
            </section>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-card sm:p-6">
              <h2 className="font-heading text-base font-bold tracking-tight">Order summary</h2>

              <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                {cartLines.map((line) => (
                  <div key={line.id} className="flex items-center gap-3">
                    <div className="relative h-14 w-14 flex-none overflow-hidden rounded-lg bg-secondary/60">
                      <Image
                        src={line.image}
                        alt={line.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">
                        {line.qty}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold">{line.name}</p>
                      <p className="text-[11px] text-muted-foreground">{money(line.price)} each</p>
                    </div>
                    <p className="text-[12px] font-bold text-navy">
                      {money(line.price * line.qty)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-2.5 border-t border-border/70 pt-4 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-semibold">{money(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount ({coupon.code})</span>
                    <span className="font-semibold">−{money(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-semibold">
                    {shipping === 0 ? "Free" : money(shipping)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border/70 pt-3">
                  <span className="font-heading text-[15px] font-bold">Total payable</span>
                  <span className="font-heading text-[17px] font-extrabold text-electric">
                    {money(total)}
                  </span>
                </div>
              </div>

              <Button type="submit" className="mt-5 h-12 w-full rounded-full text-[13px] font-semibold">
                Place order · {money(total)}
              </Button>
              <Link
                to="/cart"
                className="mt-3 block text-center text-[12px] font-medium text-muted-foreground hover:text-electric"
              >
                Back to cart
              </Link>
            </div>
          </aside>
        </form>
      </div>
    </SiteShell>
  );
}