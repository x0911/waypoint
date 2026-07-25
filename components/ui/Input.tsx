"use client";

/**
 * Input — a theme-aware, accessible text input.
 *
 * Features:
 * - Label + input association via htmlFor/id
 * - Error state with aria-invalid + aria-describedby
 * - Helper/error text display
 * - Left/right icon slots
 * - All colors via semantic tokens
 */
import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Visible label text */
  label?: string;
  /** Helper text displayed below the input */
  helperText?: string;
  /** Error message — also sets aria-invalid and aria-describedby */
  error?: string;
  /** Icon displayed on the left side of the input */
  leftIcon?: React.ReactNode;
  /** Icon displayed on the right side of the input */
  rightIcon?: React.ReactNode;
  /** Wrapper className */
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      wrapperClassName,
      label,
      helperText,
      error,
      leftIcon,
      rightIcon,
      id,
      type = "text",
      disabled,
      ...props
    },
    ref
  ) => {
    // Always call useId unconditionally — use it as fallback when id is not provided
    const generatedId = React.useId();
    const inputId = id ?? `input-${generatedId}`;
    const helperTextId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;
    const describedBy =
      [error ? errorId : null, helperText && !error ? helperTextId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}

        {/* Input wrapper (for icon positioning) */}
        <div className="relative flex items-center">
          {/* Left icon */}
          {leftIcon && (
            <span
              aria-hidden="true"
              className="absolute left-3 flex items-center text-muted"
            >
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            type={type}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              // Base
              "flex h-9 w-full rounded border bg-surface px-3 py-2 text-sm text-foreground",
              "placeholder:text-muted",
              // Border colors
              "border-border",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
              // Error state
              error ? "border-error focus-visible:ring-error" : "",
              // Disabled
              "disabled:pointer-events-none disabled:opacity-50",
              // Padding adjustments for icons
              leftIcon ? "pl-9" : "",
              rightIcon ? "pr-9" : "",
              className
            )}
            {...props}
          />

          {/* Right icon */}
          {rightIcon && (
            <span
              aria-hidden="true"
              className="absolute right-3 flex items-center text-muted"
            >
              {rightIcon}
            </span>
          )}
        </div>

        {/* Error message */}
        {error && (
          <p id={errorId} className="text-xs text-error" role="alert">
            {error}
          </p>
        )}

        {/* Helper text (only shown when no error) */}
        {helperText && !error && (
          <p id={helperTextId} className="text-xs text-muted">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

// ─── Textarea variant ──────────────────────────────────────────
export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  wrapperClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { className, wrapperClassName, label, helperText, error, id, ...props },
    ref
  ) => {
    const generatedId = React.useId();
    const textareaId = id ?? `textarea-${generatedId}`;
    const errorId = `${textareaId}-error`;

    return (
      <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
        {label && (
          <label
            htmlFor={textareaId}
            className="text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "flex min-h-[80px] w-full rounded border border-border bg-surface px-3 py-2",
            "text-sm text-foreground placeholder:text-muted",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
            "disabled:pointer-events-none disabled:opacity-50",
            "resize-y",
            error ? "border-error focus-visible:ring-error" : "",
            className
          )}
          {...props}
        />
        {error && (
          <p id={errorId} className="text-xs text-error" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-xs text-muted">{helperText}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
