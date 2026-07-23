// Marketing layout — wraps landing page, no auth required
import type { ReactNode } from "react";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
