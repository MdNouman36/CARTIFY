import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { Heart, LogOut, Package, Truck, User } from "lucide-react";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/account")({
  component: AccountLayout,
  head: () => ({ meta: [{ title: "My account — CARTIFY" }] }),
});

const NAV = [
  { to: "/account", label: "Profile", icon: User, exact: true },
  { to: "/account/orders", label: "Orders", icon: Package },
  { to: "/account/wishlist", label: "Wishlist", icon: Heart },
  { to: "/account/tracking", label: "Track order", icon: Truck },
];

function AccountLayout() {
  const { user, hydrated, signOut } = useStore();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();

  if (!hydrated) {
    return (
      <SiteShell>
        <div className="container-page py-16">
          <div className="mx-auto h-48 max-w-xl animate-pulse rounded-3xl bg-secondary" />
        </div>
      </SiteShell>
    );
  }

  if (!user) {
    return (
      <SiteShell>
        <div className="container-page py-20 text-center sm:py-28">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-secondary text-electric">
            <User className="h-7 w-7" strokeWidth={1.6} />
          </span>
          <h1 className="mt-6 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Sign in to your account
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Your orders, wishlist and delivery tracking live here once you sign in.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button asChild className="rounded-full px-6">
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full px-6">
              <Link to="/register">Create account</Link>
            </Button>
          </div>
        </div>
      </SiteShell>
    );
  }

  const initials = (user.name || user.email || "C")
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <SiteShell>
      <div className="container-page py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-10">
          <aside>
            <div className="rounded-3xl border border-border/70 bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-navy text-[13px] font-bold text-white">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-heading text-[15px] font-semibold">{user.name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  signOut();
                  toast.success("Signed out");
                  navigate({ to: "/" });
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted-foreground transition hover:text-destructive"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>

            <nav className="scrollbar-none mt-4 flex gap-1.5 overflow-x-auto lg:flex-col">
              {NAV.map((item) => {
                const Icon = item.icon;
                const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "flex flex-none items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors",
                      active
                        ? "bg-navy text-white"
                        : "text-foreground/70 hover:bg-secondary hover:text-navy",
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>

          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </SiteShell>
  );
}