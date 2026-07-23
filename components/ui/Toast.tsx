"use client";

/**
 * Toast — lightweight notification system.
 *
 * A minimal toast implementation using React context + Portal.
 * Shows notifications at the bottom-right of the screen.
 * Auto-dismisses after a configurable duration.
 * Supports success, error, warning, info variants.
 * Accessible: uses role="status" for non-interrupting messages,
 * role="alert" for error/warning messages.
 *
 * Usage:
 *   const { toast } = useToast();
 *   toast({ title: 'Saved!', variant: 'success' });
 */
import {
  AlertCircle,
  CheckCircle,
  Info,
  TriangleAlert,
  X,
} from "lucide-react";
import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

// ─── Types ─────────────────────────────────────────────────────
export type ToastVariant = "default" | "success" | "error" | "warning" | "info";

export interface ToastData {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number; // ms, 0 = persistent
  action?: {
    label: string;
    onClick: () => void;
  };
}

type ToastInput = Omit<ToastData, "id">;

// ─── Variant styles + icons ─────────────────────────────────────
const variantConfig: Record<
  ToastVariant,
  { containerClass: string; Icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>; role: "status" | "alert" }
> = {
  default: {
    containerClass: "bg-card border-border text-card-foreground",
    Icon: Info,
    role: "status",
  },
  success: {
    containerClass: "bg-success/10 border-success/30 text-foreground",
    Icon: CheckCircle,
    role: "status",
  },
  error: {
    containerClass: "bg-error/10 border-error/30 text-foreground",
    Icon: AlertCircle,
    role: "alert",
  },
  warning: {
    containerClass: "bg-warning/10 border-warning/30 text-foreground",
    Icon: TriangleAlert,
    role: "alert",
  },
  info: {
    containerClass: "bg-primary/10 border-primary/30 text-foreground",
    Icon: Info,
    role: "status",
  },
};

const iconColorClass: Record<ToastVariant, string> = {
  default: "text-muted",
  success: "text-success",
  error: "text-error",
  warning: "text-warning",
  info: "text-primary",
};

// ─── Context ───────────────────────────────────────────────────
interface ToastContextValue {
  toast: (data: ToastInput) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

// ─── Provider ──────────────────────────────────────────────────
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastData[]>([]);

  const toast = React.useCallback((data: ToastInput): string => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const newToast: ToastData = { ...data, id, duration: data.duration ?? 4000 };
    setToasts((prev) => [newToast, ...prev].slice(0, 5)); // max 5 toasts
    return id;
  }, []);

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissAll = React.useCallback(() => {
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss, dismissAll }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────────
export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a <ToastProvider>");
  }
  return ctx;
}

// ─── Toast Container ───────────────────────────────────────────
function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastData[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className={cn(
        "fixed bottom-4 right-4 z-50",
        "flex flex-col-reverse gap-2",
        "w-full max-w-sm"
      )}
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} data={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

// ─── Single Toast ──────────────────────────────────────────────
function ToastItem({
  data,
  onDismiss,
}: {
  data: ToastData;
  onDismiss: (id: string) => void;
}) {
  const reducedMotion = useReducedMotion();
  const variant = data.variant ?? "default";
  const { containerClass, Icon, role } = variantConfig[variant];

  // Auto-dismiss timer
  React.useEffect(() => {
    if (data.duration === 0) return;
    const timer = setTimeout(() => onDismiss(data.id), data.duration ?? 4000);
    return () => clearTimeout(timer);
  }, [data.id, data.duration, onDismiss]);

  return (
    <div
      role={role}
      aria-live={role === "alert" ? "assertive" : "polite"}
      className={cn(
        "flex items-start gap-3 rounded-xl border p-4 shadow-lg",
        containerClass,
        reducedMotion ? "" : "animate-slide-in-right"
      )}
    >
      {/* Variant icon */}
      <Icon
        size={18}
        strokeWidth={2}
        aria-hidden="true"
        className={cn("mt-0.5 shrink-0", iconColorClass[variant])}
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground leading-snug">
          {data.title}
        </p>
        {data.description && (
          <p className="mt-0.5 text-xs text-muted leading-snug">
            {data.description}
          </p>
        )}
        {data.action && (
          <button
            onClick={data.action.onClick}
            className="mt-1.5 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded"
          >
            {data.action.label}
          </button>
        )}
      </div>

      {/* Dismiss button */}
      <button
        onClick={() => onDismiss(data.id)}
        aria-label="Dismiss notification"
        className={cn(
          "shrink-0 rounded p-0.5 text-muted",
          "hover:text-foreground hover:bg-secondary",
          "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
          "transition-colors duration-micro"
        )}
      >
        <X size={14} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}
