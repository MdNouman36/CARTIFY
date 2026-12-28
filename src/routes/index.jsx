import { createFileRoute } from "@tanstack/react-router";
import SiteShell from "@/components/layout/SiteShell";
import HeroStage from "@/components/home/HeroStage";
import TrustStrip from "@/components/home/TrustStrip";
import CategoryRibbon from "@/components/home/CategoryRibbon";
import ProductRail from "@/components/home/ProductRail";
import OfferBanners from "@/components/home/OfferBanners";
import { BEST_SELLER_IDS, RECENT_IDS, TRENDING_IDS, pick } from "@/lib/catalog";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "CARTIFY — Shop Smart. Shop Easy." },
      {
        name: "description",
        content:
          "Affordable everyday finds across electronics, fashion, home and essentials at CARTIFY. Honest prices, free delivery over ₹999 across India.",
      },
    ],
  }),
});

function HomePage() {
  return (
    <SiteShell>
      <HeroStage />
      <TrustStrip />
      <CategoryRibbon />
      <ProductRail
        eyebrow="Trending now"
        title="Trending this week"
        description="What shoppers are adding to their carts right now — ranked by demand, not by ad spend."
        products={pick(TRENDING_IDS)}
        search={{ sort: "rating" }}
        linkLabel="See all trending"
      />
      <OfferBanners />
      <ProductRail
        eyebrow="Best sellers"
        title="Best sellers, month after month"
        description="The products that keep earning their place — top rated, rarely returned, always in stock."
        products={pick(BEST_SELLER_IDS)}
        search={{ sort: "rating" }}
        linkLabel="Shop best sellers"
      />
      <ProductRail
        eyebrow="Just landed"
        title="Recently added"
        description="Fresh arrivals across every category, added to the catalogue this month."
        products={pick(RECENT_IDS)}
        search={{ sort: "new" }}
        linkLabel="See what's new"
      />
      <div className="h-16" />
    </SiteShell>
  );
}