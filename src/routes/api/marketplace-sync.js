import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { MARKETPLACE_PROVIDERS } from "@/lib/marketplace/normalization";
import { runMarketplaceSync } from "@/lib/marketplace/sync.server";

export const Route = createFileRoute("/api/marketplace-sync")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (context.user?.role !== "admin") {
          return Response.json({ error: "Admin access required" }, { status: 403 });
        }

        const body = await request.json().catch(() => ({}));
        const provider = body?.provider || "all";
        const dryRun = body?.dryRun === true;
        if (provider !== "all" && !MARKETPLACE_PROVIDERS.includes(provider)) {
          return Response.json({ error: "provider must be amazon, flipkart, or all" }, { status: 400 });
        }

        try {
          const result = await runMarketplaceSync({
            base44: context.getBase44(),
            provider,
            dryRun,
          });
          return Response.json(result, { status: result.status === "partial_failure" ? 502 : 200 });
        } catch (error) {
          const message = error instanceof Error ? error.message : "Marketplace synchronization failed";
          return Response.json({ status: "failed", error: message.slice(0, 300) }, { status: 500 });
        }
      },
    },
  },
});
