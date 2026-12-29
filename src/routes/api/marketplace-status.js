import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { readMarketplaceStatus } from "@/lib/marketplace/sync.server";

export const Route = createFileRoute("/api/marketplace-status")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      GET: async ({ context }) => {
        if (context.user?.role !== "admin") {
          return Response.json({ error: "Admin access required" }, { status: 403 });
        }

        try {
          return Response.json(await readMarketplaceStatus({ base44: context.getBase44() }));
        } catch (error) {
          const message = error instanceof Error ? error.message : "Unable to read marketplace status";
          return Response.json({ status: "failed", error: message.slice(0, 300) }, { status: 500 });
        }
      },
    },
  },
});
