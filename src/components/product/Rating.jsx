import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Rating({ value = 0, reviews, size = "sm", className }) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return <span className={cn("text-xs text-muted-foreground", className)}>Rating unavailable</span>;
  }
  const star = size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((step) => (
          <Star
            key={step}
            className={cn(
              star,
              step <= Math.round(value)
                ? "fill-amber-400 text-amber-400"
                : "fill-muted text-muted",
            )}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-muted-foreground">
        {Number(value).toFixed(1)}
        {reviews ? ` · ${reviews.toLocaleString("en-US")}` : ""}
      </span>
    </div>
  );
}
