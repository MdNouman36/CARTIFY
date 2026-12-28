import { Check } from "lucide-react";
import { CATEGORIES } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const PRICE_BANDS = [
  { id: "0-999", label: "Under ₹1,000", min: 0, max: 999 },
  { id: "1000-2999", label: "₹1,000 – ₹2,999", min: 1000, max: 2999 },
  { id: "3000-9999", label: "₹3,000 – ₹9,999", min: 3000, max: 9999 },
  { id: "10000-", label: "₹10,000 & above", min: 10000, max: Infinity },
];

const RATINGS = [
  { id: "4", label: "4 stars & above" },
  { id: "3", label: "3 stars & above" },
];

function Option({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors",
        active ? "bg-secondary font-semibold text-navy" : "text-foreground/70 hover:bg-secondary/60",
      )}
    >
      <span className="truncate">{children}</span>
      {active && <Check className="h-3.5 w-3.5 flex-none text-electric" strokeWidth={2.5} />}
    </button>
  );
}

export default function ProductFilters({ search, onChange, onClear }) {
  return (
    <div className="space-y-7">
      <div>
        <p className="eyebrow">Category</p>
        <div className="mt-2 space-y-0.5">
          <Option active={!search.category} onClick={() => onChange({ category: undefined })}>
            All products
          </Option>
          {CATEGORIES.map((category) => (
            <Option
              key={category.slug}
              active={search.category === category.slug}
              onClick={() => onChange({ category: category.slug })}
            >
              {category.name}
            </Option>
          ))}
        </div>
      </div>

      <div>
        <p className="eyebrow">Price</p>
        <div className="mt-2 space-y-0.5">
          <Option active={!search.band} onClick={() => onChange({ band: undefined })}>
            Any price
          </Option>
          {PRICE_BANDS.map((band) => (
            <Option
              key={band.id}
              active={search.band === band.id}
              onClick={() => onChange({ band: band.id })}
            >
              {band.label}
            </Option>
          ))}
        </div>
      </div>

      <div>
        <p className="eyebrow">Rating</p>
        <div className="mt-2 space-y-0.5">
          <Option active={!search.rating} onClick={() => onChange({ rating: undefined })}>
            Any rating
          </Option>
          {RATINGS.map((rating) => (
            <Option
              key={rating.id}
              active={search.rating === rating.id}
              onClick={() => onChange({ rating: rating.id })}
            >
              {rating.label}
            </Option>
          ))}
        </div>
      </div>

      <div>
        <p className="eyebrow">Availability</p>
        <div className="mt-2">
          <Option
            active={search.inStock === "1"}
            onClick={() => onChange({ inStock: search.inStock === "1" ? undefined : "1" })}
          >
            In stock only
          </Option>
        </div>
      </div>

      <button
        type="button"
        onClick={onClear}
        className="text-[12px] font-semibold text-electric hover:underline"
      >
        Clear all filters
      </button>
    </div>
  );
}