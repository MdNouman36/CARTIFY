import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import AuthFrame from "@/components/auth/AuthFrame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
  head: () => ({ meta: [{ title: "Create an account — CARTIFY" }] }),
});

function RegisterPage() {
  const { signIn } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");

  const set = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setError("");
  };

  const submit = (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g, ""))) {
      setError("Please enter a 10-digit mobile number.");
      return;
    }
    if (form.password.length < 6) {
      setError("Choose a password of at least 6 characters.");
      return;
    }
    signIn({ name: form.name.trim(), email: form.email });
    toast.success("Account created — welcome to CARTIFY");
    navigate({ to: "/account" });
  };

  return (
    <AuthFrame
      title="Create your account"
      subtitle="One account for orders, wishlists and faster checkout across India."
      footer={
        <>
          Already shopping with us?{" "}
          <Link to="/login" className="font-semibold text-electric hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <span className="field-label">Full name</span>
          <Input
            value={form.name}
            onChange={set("name")}
            aria-label="Full name"
            placeholder="Aarav Mehta"
            className="h-11"
          />
        </div>
        <div>
          <span className="field-label">Email</span>
          <Input
            value={form.email}
            onChange={set("email")}
            aria-label="Email"
            placeholder="you@example.com"
            className="h-11"
          />
        </div>
        <div>
          <span className="field-label">Mobile number</span>
          <Input
            value={form.phone}
            onChange={set("phone")}
            aria-label="Mobile number"
            placeholder="98200 44112"
            inputMode="numeric"
            className="h-11"
          />
        </div>
        <div>
          <span className="field-label">Password</span>
          <Input
            type="password"
            value={form.password}
            onChange={set("password")}
            aria-label="Password"
            placeholder="At least 6 characters"
            className="h-11"
          />
        </div>

        {error && <p className="text-[12px] font-medium text-destructive">{error}</p>}

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          By creating an account you agree to CARTIFY&apos;s demo terms and returns policy.
        </p>

        <Button type="submit" className="h-11 w-full rounded-full text-[13px] font-semibold">
          Create account
        </Button>
      </form>
    </AuthFrame>
  );
}