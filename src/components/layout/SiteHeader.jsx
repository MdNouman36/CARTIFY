import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, Truck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CATEGORIES } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Home", to: "/" },
  { label: "Shop All", to: "/products" },
  { label: "Compare", to: "/compare" },
  { label: "New Arrivals", to: "/products", search: { sort: "new" } },
  { label: "Deals", to: "/products", search: { deals: "1" } },
];

const iconButton =
  "relative grid h-10 w-10 place-items-center rounded-full text-foreground/75 transition-colors hover:bg-secondary hover:text-navy";

function CountBubble({ count }) {
  if (!count) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-[16px] place-items-center rounded-full bg-electric px-1 text-[10px] font-bold leading-none text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export default function SiteHeader() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { cartCount, wishlist, user, signOut } = useStore();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    navigate({ to: "/products", search: term ? { q: term } : {} });
    setOpen(false);
  };

  return (
    <>
      <div className="bg-navy text-white">
        <div className="container-page flex h-9 items-center justify-center gap-2 text-[11px] font-medium tracking-[0.08em] text-white/70">
          <Truck className="h-3.5 w-3.5 text-cyan" strokeWidth={1.8} />
          <span className="truncate">
            Free shipping over ₹999 · Cash on delivery · 7-day returns
          </span>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow",
          scrolled ? "border-border/80 shadow-[0_10px_30px_-24px_rgba(10,17,40,0.5)]" : "border-transparent",
        )}
      >
        <div className="container-page flex h-16 items-center gap-3 lg:h-[74px] lg:gap-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[86%] max-w-sm p-0">
              <SheetTitle className="sr-only">CARTIFY menu</SheetTitle>
              <div className="border-b px-6 py-5">
                <span className="font-heading text-lg font-extrabold tracking-[0.18em] text-navy">
                  CARTIFY
                </span>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  Shop smart. Shop easy.
                </p>
              </div>
              <form onSubmit={submitSearch} className="border-b px-6 py-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search products"
                    className="pl-9"
                    aria-label="Search products"
                  />
                </div>
              </form>
              <nav className="flex flex-col px-3 py-3">
                {NAV.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    search={item.search}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/80 hover:bg-secondary hover:text-navy"
                  >
                    {item.label}
                  </Link>
                ))}
                <p className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Categories
                </p>
                {CATEGORIES.map((category) => (
                  <Link
                    key={category.slug}
                    to="/products"
                    search={{ category: category.slug }}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm text-foreground/70 hover:bg-secondary hover:text-navy"
                  >
                    {category.name}
                  </Link>
                ))}
                <div className="mt-3 flex flex-col gap-2 border-t px-3 pt-4">
                  <Link
                    to={user ? "/account" : "/login"}
                    onClick={() => setOpen(false)}
                    className="text-sm font-semibold text-electric"
                  >
                    {user ? "My account" : "Sign in / Register"}
                  </Link>
                  <Link
                    to="/admin"
                    onClick={() => setOpen(false)}
                    className="text-sm text-muted-foreground"
                  >
                    Admin dashboard
                  </Link>
                </div>
              </nav>
            </SheetContent>
          </Sheet>

          <Link to="/" className="flex flex-none items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyan text-white shadow-glow">
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-heading text-[19px] font-extrabold tracking-[0.18em] text-navy">
                CARTIFY
              </span>
              <span className="mt-1 hidden text-[8px] font-semibold uppercase tracking-[0.24em] text-muted-foreground sm:block">
                Shop smart. Shop easy.
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => {
              const active = pathname === item.to && !item.search;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  search={item.search}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-secondary text-navy"
                      : "text-foreground/70 hover:bg-secondary/70 hover:text-navy",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <form onSubmit={submitSearch} className="ml-auto hidden max-w-md flex-1 md:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search headphones, laptops, lamps…"
                aria-label="Search products"
                className="h-11 rounded-full border-border/80 bg-secondary/60 pl-10 pr-24 text-sm focus-visible:bg-white"
              />
              <Button
                type="submit"
                size="sm"
                className="absolute right-1.5 top-1/2 h-8 -translate-y-1/2 rounded-full px-4 text-[12px]"
              >
                Search
              </Button>
            </div>
          </form>

          <div className="ml-auto flex flex-none items-center gap-0.5 md:ml-0">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" className={iconButton} aria-label="Account menu">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-[11px] font-bold text-white">
                      {(user.name || user.email || "C").charAt(0).toUpperCase()}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/account">My profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/account/orders">Order history</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/account/tracking">Track an order</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/admin">Admin dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={signOut}>Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/login" aria-label="Sign in" className={iconButton}>
                <User className="h-[18px] w-[18px]" strokeWidth={1.8} />
              </Link>
            )}

            <Link to="/account/wishlist" aria-label="Wishlist" className={iconButton}>
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.8} />
              <CountBubble count={wishlist.length} />
            </Link>

            <Link to="/cart" aria-label="Shopping cart" className={iconButton}>
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.8} />
              <CountBubble count={cartCount} />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
