"use client";

/**
 * NewTripPage — /trips/new
 *
 * Multi-field form: title, description, start/end dates, currency.
 * Zod validation, Supabase insert, redirect to /trips/<id> on success.
 */
import { AlertCircle, ArrowLeft, Calendar, DollarSign, MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { createTripSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

// Popular currencies for the select
const CURRENCIES = [
  { code: "USD", label: "USD — US Dollar" },
  { code: "EUR", label: "EUR — Euro" },
  { code: "GBP", label: "GBP — British Pound" },
  { code: "JPY", label: "JPY — Japanese Yen" },
  { code: "CAD", label: "CAD — Canadian Dollar" },
  { code: "AUD", label: "AUD — Australian Dollar" },
  { code: "CHF", label: "CHF — Swiss Franc" },
  { code: "CNY", label: "CNY — Chinese Yuan" },
  { code: "KRW", label: "KRW — South Korean Won" },
  { code: "INR", label: "INR — Indian Rupee" },
  { code: "BRL", label: "BRL — Brazilian Real" },
  { code: "MXN", label: "MXN — Mexican Peso" },
  { code: "SGD", label: "SGD — Singapore Dollar" },
  { code: "THB", label: "THB — Thai Baht" },
  { code: "ZAR", label: "ZAR — South African Rand" },
] as const;

export default function NewTripPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setGlobalError(null);

    const result = createTripSchema.safeParse({
      title,
      description: description || null,
      start_date: startDate || null,
      end_date: endDate || null,
      budget_currency: currency,
    });

    if (!result.success) {
      const errors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string;
        if (!errors[field]) errors[field] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setGlobalError("You must be signed in to create a trip.");
      setLoading(false);
      return;
    }

    const insertPayload = {
      owner_id: user.id,
      title: result.data.title,
      description: result.data.description ?? null,
      start_date: result.data.start_date ?? null,
      end_date: result.data.end_date ?? null,
      budget_currency: result.data.budget_currency,
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await supabase
      .from("trips")
      .insert(insertPayload as any)
      .select("id")
      .single<{ id: string }>();

    if (error || !data) {
      setGlobalError(error?.message ?? "Failed to create trip. Please try again.");
      setLoading(false);
      return;
    }

    router.push(`/trips/${data.id}`);
  }

  return (
    <div className="max-w-xl mx-auto">
      {/* Back link */}
      <Link
        href="/trips"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors duration-micro mb-6"
      >
        <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
        Back to my trips
      </Link>

      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-foreground mb-1">
          New Trip
        </h1>
        <p className="text-muted">Fill in the details and invite your group after.</p>
      </div>

      {/* Form card */}
      <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
        {/* Global error */}
        {globalError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2 rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error"
          >
            <AlertCircle size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" />
            {globalError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Title */}
          <Input
            id="trip-title"
            label="Trip name"
            type="text"
            placeholder="Tokyo Highlights 2025"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            leftIcon={<MapPin size={16} strokeWidth={2} />}
            error={fieldErrors["title"]}
            required
          />

          {/* Description */}
          <Textarea
            id="trip-description"
            label="Description"
            placeholder="A quick overview of the trip — destinations, vibe, highlights…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={fieldErrors["description"]}
            rows={3}
          />

          {/* Date range */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="start-date"
              label="Start date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              leftIcon={<Calendar size={16} strokeWidth={2} />}
              error={fieldErrors["start_date"]}
            />
            <Input
              id="end-date"
              label="End date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              leftIcon={<Calendar size={16} strokeWidth={2} />}
              error={fieldErrors["end_date"]}
            />
          </div>

          {/* Currency */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="budget-currency"
              className="text-sm font-medium text-foreground"
            >
              Budget currency
            </label>
            <div className="relative">
              <DollarSign
                size={16}
                strokeWidth={2}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="budget-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full appearance-none rounded-lg border border-border bg-background pl-9 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors duration-micro"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="flex-1"
              id="create-trip-btn"
            >
              Create Trip
            </Button>
            <Link href="/trips" tabIndex={-1}>
              <Button type="button" variant="outline" size="md">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
