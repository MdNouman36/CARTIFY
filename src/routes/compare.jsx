import { createFileRoute } from "@tanstack/react-router";
import SiteShell from "@/components/layout/SiteShell";
import MarketplaceComparison from "@/components/marketplace/MarketplaceComparison";

export const Route = createFileRoute("/compare")({
  component: ComparePage,
  head: () => ({
    meta: [
      { title: "Compare marketplace offers — CARTIFY" },
      {
        name: "description",
        content: "Compare verified Amazon India and Flipkart offers when authorized marketplace data is available.",
      },
    ],
  }),
});

function ComparePage() {
  return (
    <SiteShell>
      <div className="border-b border-border/70 bg-secondary/40">
        <div className="container-page py-10 sm:py-12">
          <p className="eyebrow">Verified marketplace data</p>
          <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
            Compare real offers
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            CARTIFY groups products only when authorized source data includes a matching GTIN, EAN, UPC, MPN, or brand/model identity. Titles alone are never used to merge offers.
          </p>
        </div>
      </div>
      <main className="container-page py-8 sm:py-10">
        <MarketplaceComparison />
      </main>
    </SiteShell>
  );
}
