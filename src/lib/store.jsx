import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { COUPONS, PRODUCTS } from "@/lib/catalog";
import { normalizeProductRecord } from "@/lib/marketplace/normalization";

const STORAGE_KEY = "cartify-store-v1";
const FREE_SHIPPING_OVER = 999;
const SHIPPING_FEE = 79;

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [user, setUser] = useState(null);
  const [coupon, setCoupon] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState(PRODUCTS);
  const [productsLoading, setProductsLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved.cart)) setCart(saved.cart);
        if (Array.isArray(saved.wishlist)) setWishlist(saved.wishlist);
        if (saved.user) setUser(saved.user);
        if (saved.coupon) setCoupon(saved.coupon);
        if (Array.isArray(saved.orders)) setOrders(saved.orders);
      }
    } catch {
      /* ignore unreadable storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return undefined;
    let cancelled = false;

    fetch("/api/public-routes/products")
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load products");
        return response.json();
      })
      .then((data) => {
        if (cancelled || !Array.isArray(data)) return;
        setProducts(data.map(normalizeProductRecord));
      })
      .catch(() => {
        // Keep the curated catalogue available if the marketplace endpoint is unavailable.
      })
      .finally(() => {
        if (!cancelled) setProductsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cart, wishlist, user, coupon, orders }),
      );
    } catch {
      /* ignore storage quota errors */
    }
  }, [hydrated, cart, wishlist, user, coupon, orders]);

  const value = useMemo(() => {
    const cartLines = cart
      .map((line) => {
        const product = products.find((item) => item.id === line.id);
        return product ? { ...product, qty: line.qty } : null;
      })
      .filter((line) => line && (!line.source || line.source === "curated"));

    const cartCount = cartLines.reduce((sum, line) => sum + line.qty, 0);
    const subtotal = cartLines.reduce((sum, line) => sum + line.price * line.qty, 0);
    const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
    const afterDiscount = subtotal - discount;
    const shipping = subtotal === 0 || afterDiscount >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
    const total = afterDiscount + shipping;

    const addToCart = (id, qty = 1) => {
      const selectedProduct = products.find((item) => item.id === id);
      if (selectedProduct && selectedProduct.source && selectedProduct.source !== "curated") return;
      setCart((prev) => {
        const existing = prev.find((line) => line.id === id);
        if (existing) {
          return prev.map((line) =>
            line.id === id ? { ...line, qty: line.qty + qty } : line,
          );
        }
        return [...prev, { id, qty }];
      });
    };

    const setQty = (id, qty) => {
      const next = Math.max(1, Math.min(99, Number(qty) || 1));
      setCart((prev) => prev.map((line) => (line.id === id ? { ...line, qty: next } : line)));
    };

    const removeFromCart = (id) => setCart((prev) => prev.filter((line) => line.id !== id));

    const toggleWishlist = (id) =>
      setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    const applyCoupon = (rawCode) => {
      const code = String(rawCode || "").trim().toUpperCase();
      if (!code) return { ok: false, message: "Enter a coupon code." };
      const match = COUPONS.find((c) => c.code === code);
      if (!match) return { ok: false, message: "That code is not valid." };
      if (subtotal === 0) return { ok: false, message: "Add something to your cart first." };
      setCoupon({ code: match.code, percent: match.percent });
      return { ok: true, message: `${match.code} applied — ${match.percent}% off.` };
    };

    const placeOrder = ({ address, payment }) => {
      const order = {
        id: `CRT-${Math.floor(48300 + Math.random() * 600)}`,
        date: new Date().toISOString().slice(0, 10),
        status: "Processing",
        items: cartLines.map((line) => ({
          id: line.id,
          name: line.name,
          qty: line.qty,
          price: line.price,
          image: line.image,
        })),
        subtotal,
        discount,
        shipping,
        total,
        address,
        payment,
      };
      setOrders((prev) => [order, ...prev]);
      setCart([]);
      setCoupon(null);
      return order;
    };

    return {
      hydrated,
      cart,
      cartLines,
      cartCount,
      subtotal,
      discount,
      shipping,
      total,
      wishlist,
      wishlistProducts: wishlist.map((id) => products.find((item) => item.id === id)).filter(Boolean),
      coupon,
      user,
      orders,
      allOrders: [...orders],
      products,
      productsLoading,
      addToCart,
      setQty,
      removeFromCart,
      clearCart: () => setCart([]),
      toggleWishlist,
      applyCoupon,
      removeCoupon: () => setCoupon(null),
      signIn: ({ name, email }) => setUser({ name, email }),
      signOut: () => setUser(null),
      updateUser: (patch) => setUser((prev) => ({ ...(prev || {}), ...patch })),
      placeOrder,
    };
  }, [hydrated, cart, wishlist, user, coupon, orders, products, productsLoading]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}

export const PRODUCT_COUNT = PRODUCTS.length;
