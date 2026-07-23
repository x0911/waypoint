"use client";

/**
 * Modal — an accessible dialog component.
 *
 * Built using the native HTML <dialog> element (modern approach — no library needed).
 * Traps focus, closes on Escape, manages scroll lock, supports backdrop click to close.
 *
 * Note: Uses the native <dialog> element with showModal() for proper accessibility:
 * - Focus trapped within dialog
 * - Background scrolling locked
 * - Screen reader role="dialog" with aria-modal="true"
 * - Escape key closes the dialog natively
 *
 * Subcomponents: ModalHeader, ModalTitle, ModalDescription, ModalFooter
 */
import { X } from "lucide-react";
import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

export interface ModalProps {
  /** Whether the modal is open */
  open: boolean;
  /** Called when the modal requests to close (Escape, backdrop click, close button) */
  onClose: () => void;
  /** Modal content */
  children: React.ReactNode;
  /** Size variant */
  size?: "sm" | "md" | "lg" | "xl" | "full";
  /** If true, clicking the backdrop does not close the modal */
  disableBackdropClose?: boolean;
  /** Additional className for the dialog panel */
  className?: string;
  /** Accessible label for the dialog (used if no ModalTitle is present) */
  "aria-label"?: string;
}

const sizeStyles = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  full: "max-w-[calc(100vw-2rem)]",
} as const;

export function Modal({
  open,
  onClose,
  children,
  size = "md",
  disableBackdropClose = false,
  className,
  "aria-label": ariaLabel,
}: ModalProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const titleId = React.useId();

  // Control dialog open/close using the native showModal/close API
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Handle Escape key (dialog handles natively, but we need to call onClose)
  const handleClose = React.useCallback(() => {
    onClose();
  }, [onClose]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (disableBackdropClose) return;
    // Close only if the click was on the dialog element itself (backdrop)
    if (e.target === dialogRef.current) {
      handleClose();
    }
  };

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={handleBackdropClick}
      aria-labelledby={ariaLabel ? undefined : titleId}
      aria-label={ariaLabel}
      aria-modal="true"
      className={cn(
        // Reset default dialog styles
        "m-auto rounded-xl p-0",
        // Background and border
        "bg-card text-card-foreground shadow-xl",
        "border border-border",
        // Size
        "w-full",
        sizeStyles[size],
        // Backdrop
        "backdrop:bg-foreground/50 backdrop:backdrop-blur-sm",
        // Animation
        reducedMotion ? "" : "animate-scale-in",
        className
      )}
    >
      {/* Pass titleId to ModalTitle for aria-labelledby */}
      <ModalContext.Provider value={{ titleId, onClose: handleClose }}>
        {children}
      </ModalContext.Provider>
    </dialog>
  );
}

// ─── Context ───────────────────────────────────────────────────
const ModalContext = React.createContext<{
  titleId: string;
  onClose: () => void;
} | null>(null);

function useModalContext() {
  const ctx = React.useContext(ModalContext);
  if (!ctx) throw new Error("Modal subcomponents must be used within <Modal>");
  return ctx;
}

// ─── Subcomponents ─────────────────────────────────────────────
export function ModalHeader({
  children,
  className,
  showCloseButton = true,
}: {
  children: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
}) {
  const { onClose } = useModalContext();
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 p-6 pb-4",
        className
      )}
    >
      <div className="flex-1">{children}</div>
      {showCloseButton && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Close dialog"
          className="shrink-0 text-muted hover:text-foreground"
        >
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

export function ModalTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { titleId } = useModalContext();
  return (
    <h2
      id={titleId}
      className={cn(
        "font-heading text-xl font-semibold leading-tight text-foreground",
        className
      )}
    >
      {children}
    </h2>
  );
}

export function ModalDescription({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("mt-1 text-sm text-muted", className)}>{children}</p>
  );
}

export function ModalContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("px-6 pb-4", className)}>{children}</div>
  );
}

export function ModalFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-3 border-t border-border px-6 py-4",
        className
      )}
    >
      {children}
    </div>
  );
}
