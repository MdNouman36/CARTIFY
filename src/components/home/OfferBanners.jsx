import { Link } from "@tanstack/react-router";
import { ArrowRight, Tag } from "lucide-react";
import { Image } from "@/components/ui/image";
import { IMG } from "@/lib/catalog";

const OFFERS = [
  {
    image: IMG.bannerTech,
    eyebrow: "Computing week",
    title: "Up to 40% off laptops & peripherals",
    copy: "Workstation-grade performance, without the workstation price.",
    code: "CARTIFY10",
    category: "computing",
    align: "left",
  },
  {
    image: IMG.bannerWearables,
    eyebrow: "New season",
    title: "Wearables, re-engineered",
    copy: "Titanium cases, two-week batteries, prices that make sense.",
    code: "SMART20",
    category: "wearables",
    align: "left",
  },
];

export default function OfferBanners() {
  return (
    <section className="container-page pt-14 sm:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Special offers</p>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            This week&apos;s discounts
          </h2>
        </div>
        <Link
          to="/products"
          search={{ deals: "1" }}
          className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-electric"
        >
          All deals
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="mt-7 grid gap-4 md:grid-cols-2">
        {OFFERS.map((offer) => (
          <Link
            key={offer.code}
            to="/products"
            search={{ category: offer.category }}
            className="group relative isolate overflow-hidden rounded-3xl bg-navy"
          >
            <Image
              src={offer.image}
              alt=""
              className="absolute inset-0 -z-10 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-navy via-navy/80 to-navy/20" />
            <div className="flex min-h-[248px] flex-col justify-between gap-8 p-6 sm:min-h-[300px] sm:p-8">
              <span className="w-fit rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur">
                {offer.eyebrow}
              </span>
              <div>
                <h3 className="max-w-[19rem] font-heading text-[22px] font-bold leading-tight tracking-tight text-white sm:text-[26px]">
                  {offer.title}
                </h3>
                <p className="mt-2 max-w-[20rem] text-[13px] leading-relaxed text-white/65">
                  {offer.copy}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/30 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-cyan">
                    <Tag className="h-3.5 w-3.5" strokeWidth={1.8} />
                    {offer.code}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                    Shop now
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}