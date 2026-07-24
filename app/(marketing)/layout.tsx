/**
 * Marketing layout — wrapper for the public landing page.
 * No session required. Minimal — just children.
 */
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
