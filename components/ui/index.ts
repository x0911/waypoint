/**
 * components/ui/index.ts
 * Re-exports all UI primitives for convenient imports.
 *
 * Usage:
 *   import { Button, Card, Input } from '@/components/ui';
 */

// Primitives
export { Button } from "./Button";
export type { ButtonProps, ButtonVariant, ButtonSize } from "./Button";

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./Card";
export type { CardProps } from "./Card";

export { Input, Textarea } from "./Input";
export type { InputProps, TextareaProps } from "./Input";

export { Badge } from "./Badge";
export type { BadgeProps, BadgeVariant } from "./Badge";

export { Avatar, AvatarGroup } from "./Avatar";
export type { AvatarProps, AvatarGroupProps, AvatarSize } from "./Avatar";

export {
  Modal,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalContent,
  ModalFooter,
} from "./Modal";
export type { ModalProps } from "./Modal";

export { ToastProvider, useToast } from "./Toast";
export type { ToastData, ToastVariant } from "./Toast";
