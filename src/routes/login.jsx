import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import AuthFrame from "@/components/auth/AuthFrame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEMO_USER } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({ meta: [{ title: "Sign in — CARTIFY" }] }),
});

function LoginPage() {
  const { signIn } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setError("");
  };

  const submit = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) || form.password.length < 6) {
      setError("Enter a valid email and a password of at least 6 characters.");
      return;
    }
    const name = form.email.split("@")[0].replace(/[._-]/g, " ");
    signIn({ name: name.replace(/\b\w/g, (c) => c.toUpperCase()), email: form.email });
    toast.success("Welcome back to CARTIFY");
    navigate({ to: "/account" });
  };

  const demo = () => {
    signIn({ name: DEMO_USER.name, email: DEMO_USER.email });
    toast.success(`Signed in as ${DEMO_USER.name}`);
    navigate({ to: "/account" });
  };

  return (
    <AuthFrame
      title="Welcome back"
      subtitle="Sign in to track orders, save favourites and check out faster."
      footer={
        <>
          New to CARTIFY?{" "}
          <Link to="/register" className="font-semibold text-electric hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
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
          <span className="field-label">Password</span>
          <div className="relative">
            <Input
              type={show ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              aria-label="Password"
              placeholder="••••••••"
              className="h-11 pr-11"
            />
            <button
              type="button"
              onClick={() => setShow((value) => !value)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-secondary"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && <p className="text-[12px] font-medium text-destructive">{error}</p>}

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <input type="checkbox" defaultChecked className="h-3.5 w-3.5 accent-[#0047FF]" />
            Keep me signed in
          </label>
          <Link
            to="/forgot-password"
            className="text-[12px] font-semibold text-electric hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" className="h-11 w-full rounded-full text-[13px] font-semibold">
          Sign in
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={demo}
          className="h-11 w-full rounded-full text-[13px]"
        >
          Use the demo account
        </Button>
      </form>
    </AuthFrame>
  );
}