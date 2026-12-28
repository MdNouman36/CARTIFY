import { Link } from "@tanstack/react-router";
import { Check, ShoppingBag } from "lucide-react";
import { Image } from "@/components/ui/image";
import { IMG } from "@/lib/catalog";

export default function AuthFrame({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-[420px]">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyan text-white shadow-glow">
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-heading text-[19px] font-extrabold tracking-[0.18em] text-navy">
                CARTIFY
              </span>
              <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Shop smart. Shop easy.
              </span>
            </span>
          </Link>

          <h1 className="mt-10 font-heading text-[28px] font-extrabold leading-tight tracking-tight sm:text-[32px]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>

          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6 text-[13px] text-muted-foreground">{footer}</div>}

          <p className="mt-10 text-[11px] leading-relaxed text-muted-foreground">
            Prototype only — this sign-in is stored in your browser and nothing is sent to a
            server.
          </p>
        </div>
      </div>

      <aside className="relative hidden overflow-hidden bg-navy lg:block">
        <Image
          src={IMG.hero}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/75 to-navy/25" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <p className="font-heading text-[42px] font-extrabold leading-[0.95] tracking-[-0.03em]">
            Shop smart.
            <br />
            Shop easy.
          </p>
          <ul className="mt-6 space-y-2.5 text-[13px] text-white/70">
            {[
              "24 products across 7 curated categories",
              "Free delivery on orders over ₹999",
              "UPI, cards and cash on delivery",
              "7-day returns with prepaid pickup",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 flex-none text-cyan" strokeWidth={2.5} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}