import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MailCheck } from "lucide-react";
import AuthFrame from "@/components/auth/AuthFrame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
  head: () => ({ meta: [{ title: "Reset your password — CARTIFY" }] }),
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter the email address linked to your account.");
      return;
    }
    setError("");
    setSent(true);
  };

  return (
    <AuthFrame
      title="Reset your password"
      subtitle="We'll email you a link to choose a new password. The link stays valid for 30 minutes."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-electric hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div className="rounded-2xl border border-border bg-secondary/40 p-5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-electric shadow-sm">
            <MailCheck className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <p className="mt-4 font-heading text-[15px] font-semibold">Check your inbox</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            If an account exists for <span className="font-medium text-navy">{email}</span>,
            you&apos;ll get a reset link in a minute or two.
          </p>
          <Button
            variant="outline"
            onClick={() => setSent(false)}
            className="mt-4 h-10 rounded-full text-[12px]"
          >
            Use a different email
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <span className="field-label">Email</span>
            <Input
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              aria-label="Email"
              placeholder="you@example.com"
              className="h-11"
            />
          </div>

          {error && <p className="text-[12px] font-medium text-destructive">{error}</p>}

          <Button type="submit" className="h-11 w-full rounded-full text-[13px] font-semibold">
            Send reset link
          </Button>
        </form>
      )}
    </AuthFrame>
  );
}