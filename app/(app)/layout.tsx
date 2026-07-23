// App shell layout — wraps all authenticated pages
// Session/auth protection added in Phase 4
import type { ReactNode } from "react";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* App nav — built in Phase 5 */}
      <main className="flex-1">{children}</main>
    </div>
  );
}
