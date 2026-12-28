import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { IMG } from "@/lib/catalog";

export default function HeroStage() {
  return (
    <section
      aria-label="CARTIFY — shop smart, shop easy"
      className="relative w-full overflow-hidden bg-navy text-white"
      style={{
        backgroundImage:
          "radial-gradient(86% 114% at 26% 42%, rgba(0,71,255,0.55) 0%, rgba(0,71,255,0.22) 34%, rgba(1,10,22,0) 68%)",
      }}
    >
      <div className="container-page">
        <div className="grid gap-10 py-12 md:grid-cols-[1fr_47%] md:items-stretch md:gap-8 lg:gap-12 lg:py-14">
          <div className="flex min-w-0 flex-col justify-between gap-10 md:gap-0">
            <h1 className="font-heading text-[clamp(2.25rem,7.4vw,5.6rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
              Shop smart.
              <br />
              Shop easy.
            </h1>

            <div className="flex flex-col items-start gap-5 md:mt-14">
              <p className="max-w-[30rem] text-[15px] leading-[1.55] text-[#c9d2dd] sm:text-base">
                Affordable everyday finds across electronics, fashion, home and
                essentials — chosen for build quality, priced for real life. New trends
                land every week, with free 2-day delivery over ₹999, easy 7-day returns
                and cash on delivery across India.
              </p>
              <Link
                to="/products"
                className="group inline-flex items-center gap-3 rounded-full border border-white/55 px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors duration-300 hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
              >
                Shop the collection
                <ArrowRight
                  className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </div>

          <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#04101f] md:aspect-[602/628] md:mr-[6px]">
            <Image
              src={IMG.hero}
              alt="Aether Pro wireless headphones on a navy plinth"
              className="h-full w-full object-cover"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}