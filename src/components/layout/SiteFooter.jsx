import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Instagram, Mail, MapPin, Phone, ShoppingBag, Youtube } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES } from "@/lib/catalog";

const COMPANY = [
  { label: "All products", to: "/products" },
  { label: "New arrivals", to: "/products", search: { sort: "new" } },
  { label: "Best sellers", to: "/products", search: { sort: "rating" } },
  { label: "Deals", to: "/products", search: { deals: "1" } },
];

const ACCOUNT = [
  { label: "My profile", to: "/account" },
  { label: "Order history", to: "/account/orders" },
  { label: "Wishlist", to: "/account/wishlist" },
  { label: "Track an order", to: "/account/tracking" },
];

const HELP = [
  { label: "Shopping cart", to: "/cart" },
  { label: "Checkout", to: "/checkout" },
  { label: "Sign in", to: "/login" },
  { label: "Admin dashboard", to: "/admin" },
];

export default function SiteFooter() {
  const [email, setEmail] = useState("");

  const subscribe = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("You're on the list — 10% off is on its way.");
    setEmail("");
  };

  return (
    <footer className="mt-16 bg-navy text-white">
      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-8">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyan text-white">
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-heading text-[19px] font-extrabold tracking-[0.18em]">
                CARTIFY
              </span>
              <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.24em] text-white/50">
                Shop smart. Shop easy.
              </span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-white/60">
            A curated store for electronics, fashion, home and everyday essentials. Honest
            pricing, real product testing, and delivery that shows up when it says it will.
          </p>

          <form onSubmit={subscribe} className="mt-6 flex max-w-sm gap-2">
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email for offers"
              aria-label="Email address for offers"
              className="h-11 rounded-full border-white/15 bg-white/5 text-white placeholder:text-white/40 focus-visible:ring-cyan"
            />
            <Button
              type="submit"
              className="h-11 flex-none rounded-full bg-white px-5 text-navy hover:bg-cyan hover:text-navy"
            >
              Join
            </Button>
          </form>

          <div className="mt-6 space-y-2 text-[13px] text-white/60">
            <a href="mailto:care@cartify.shop" className="flex items-center gap-2 hover:text-white">
              <Mail className="h-3.5 w-3.5" strokeWidth={1.8} />
              care@cartify.shop
            </a>
            <a href="tel:+912261220000" className="flex items-center gap-2 hover:text-white">
              <Phone className="h-3.5 w-3.5" strokeWidth={1.8} />
              +91 22 6122 0000
            </a>
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.8} />
              Unit 14, Marine Lines, Mumbai 400002
            </p>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">Shop</p>
          <ul className="mt-4 space-y-2.5 text-[13px] text-white/70">
            {CATEGORIES.map((category) => (
              <li key={category.slug}>
                <Link
                  to="/products"
                  search={{ category: category.slug }}
                  className="hover:text-white"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
            Company
          </p>
          <ul className="mt-4 space-y-2.5 text-[13px] text-white/70">
            {COMPANY.map((item) => (
              <li key={item.label}>
                <Link to={item.to} search={item.search} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
            Account
          </p>
          <ul className="mt-4 space-y-2.5 text-[13px] text-white/70">
            {ACCOUNT.map((item) => (
              <li key={item.label}>
                <Link to={item.to} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
            Help
          </p>
          <ul className="mt-4 space-y-2.5 text-[13px] text-white/70">
            {HELP.map((item) => (
              <li key={item.label}>
                <Link to={item.to} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
          <p className="text-[11px] text-white/40">
            © 2026 CARTIFY. All rights reserved. · Demo storefront, no real payments are
            processed.
          </p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              {["VISA", "MC", "UPI", "AMEX"].map((brand) => (
                <span
                  key={brand}
                  className="rounded border border-white/15 px-2 py-1 text-[9px] font-semibold tracking-[0.1em] text-white/50"
                >
                  {brand}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CARTIFY on Instagram"
                className="grid h-8 w-8 place-items-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Instagram className="h-4 w-4" strokeWidth={1.8} />
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CARTIFY on YouTube"
                className="grid h-8 w-8 place-items-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Youtube className="h-4 w-4" strokeWidth={1.8} />
              </a>
              <a
                href="mailto:care@cartify.shop"
                aria-label="Email CARTIFY"
                className="grid h-8 w-8 place-items-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}