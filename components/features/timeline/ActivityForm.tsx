"use client";

/**
 * ActivityForm — modal form to add or edit a single activity.
 *
 * Fields: title, category, start_time, end_time, cost_amount, location_name, description
 * Validation: zod via createActivitySchema / updateActivitySchema
 * On submit: calls the provided onSubmit callback (add vs edit differs only in the caller)
 */
import React, { useId } from "react";
import { Modal, ModalHeader, ModalTitle, ModalContent, ModalFooter } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { getCategoryConfig } from "./categoryConfig";
import { ACTIVITY_CATEGORIES } from "@/lib/validation/schemas";
import type { Activity } from "./types";

export interface ActivityFormValues {
  title: string;
  category: string;
  location_name: string;
  start_time: string;
  end_time: string;
  cost_amount: string; // kept as string during editing, parsed on submit
  description: string;
}

interface ActivityFormProps {
  open: boolean;
  onClose: () => void;
  /** When provided, the form is in edit mode and pre-filled */
  activity?: Activity | null;
  dayLabel: string;
  tripCurrency: string;
  /** Called with validated values on successful submit */
  onSubmit: (values: ActivityFormValues) => Promise<void>;
}

const DEFAULT_VALUES: ActivityFormValues = {
  title: "",
  category: "other",
  location_name: "",
  start_time: "",
  end_time: "",
  cost_amount: "",
  description: "",
};

function activityToFormValues(a: Activity): ActivityFormValues {
  return {
    title: a.title,
    category: a.category ?? "other",
    location_name: a.location_name ?? "",
    start_time: a.start_time ?? "",
    end_time: a.end_time ?? "",
    cost_amount: a.cost_amount !== null && a.cost_amount !== undefined ? String(a.cost_amount) : "",
    description: a.description ?? "",
  };
}

export function ActivityForm({
  open,
  onClose,
  activity,
  dayLabel,
  tripCurrency,
  onSubmit,
}: ActivityFormProps) {
  const isEditing = Boolean(activity);
  const formId = useId();

  // State initialized from the activity prop on mount.
  // TripEditor passes key={activity?.id ?? 'new'} so this component
  // is fully remounted whenever the target activity changes, giving us
  // a fresh state without any effect-based synchronization.
  const [values, setValues] = React.useState<ActivityFormValues>(
    activity ? activityToFormValues(activity) : DEFAULT_VALUES
  );
  const [errors, setErrors] = React.useState<Partial<ActivityFormValues>>({});
  const [submitting, setSubmitting] = React.useState(false);

  function set(field: keyof ActivityFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clear error on edit
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate(): boolean {
    const errs: Partial<ActivityFormValues> = {};
    if (!values.title.trim()) errs.title = "Title is required";
    if (values.title.trim().length > 200) errs.title = "Max 200 characters";
    if (values.start_time && !/^\d{2}:\d{2}$/.test(values.start_time))
      errs.start_time = "Use HH:MM format";
    if (values.end_time && !/^\d{2}:\d{2}$/.test(values.end_time))
      errs.end_time = "Use HH:MM format";
    if (values.cost_amount && isNaN(Number(values.cost_amount)))
      errs.cost_amount = "Enter a valid number";
    if (values.cost_amount && Number(values.cost_amount) < 0)
      errs.cost_amount = "Must be zero or greater";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit(values);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  const categorySelectId = `${formId}-category`;

  return (
    <Modal open={open} onClose={onClose} size="lg">
      <ModalHeader>
        <ModalTitle>{isEditing ? "Edit Activity" : "Add Activity"}</ModalTitle>
        <p className="text-xs text-muted mt-0.5">{dayLabel}</p>
      </ModalHeader>

      <ModalContent>
        <form id={formId} onSubmit={handleSubmit} noValidate>
          <div className="space-y-4">
            {/* Title */}
            <Input
              label="Title *"
              id={`${formId}-title`}
              value={values.title}
              onChange={(e) => set("title", e.target.value)}
              error={errors.title}
              placeholder="e.g. Eiffel Tower visit"
              maxLength={200}
              autoFocus
            />

            {/* Category */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor={categorySelectId} className="text-sm font-medium text-foreground">
                Category
              </label>
              <div className="relative">
                <select
                  id={categorySelectId}
                  value={values.category}
                  onChange={(e) => set("category", e.target.value)}
                  className="flex h-9 w-full rounded border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background appearance-none pr-8"
                >
                  {ACTIVITY_CATEGORIES.map((cat) => {
                    const { label } = getCategoryConfig(cat);
                    return (
                      <option key={cat} value={cat}>
                        {label}
                      </option>
                    );
                  })}
                </select>
                {/* Chevron */}
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 4l4 4 4-4" />
                  </svg>
                </span>
              </div>
            </div>

            {/* Location */}
            <Input
              label="Location"
              id={`${formId}-location`}
              value={values.location_name}
              onChange={(e) => set("location_name", e.target.value)}
              placeholder="e.g. Champ de Mars, Paris"
              maxLength={200}
            />

            {/* Time range */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Start time"
                id={`${formId}-start`}
                type="time"
                value={values.start_time}
                onChange={(e) => set("start_time", e.target.value)}
                error={errors.start_time}
              />
              <Input
                label="End time"
                id={`${formId}-end`}
                type="time"
                value={values.end_time}
                onChange={(e) => set("end_time", e.target.value)}
                error={errors.end_time}
              />
            </div>

            {/* Cost */}
            <Input
              label={`Cost (${tripCurrency})`}
              id={`${formId}-cost`}
              type="number"
              min="0"
              step="0.01"
              value={values.cost_amount}
              onChange={(e) => set("cost_amount", e.target.value)}
              error={errors.cost_amount}
              placeholder="0.00"
            />

            {/* Description */}
            <Textarea
              label="Notes"
              id={`${formId}-desc`}
              value={values.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Optional details…"
              maxLength={1000}
              className="min-h-[72px]"
            />
          </div>
        </form>
      </ModalContent>

      <ModalFooter>
        <Button variant="ghost" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          form={formId}
          type="submit"
          variant="primary"
          loading={submitting}
        >
          {isEditing ? "Save changes" : "Add activity"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
