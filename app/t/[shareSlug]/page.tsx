// Public read-only itinerary — SSR, built in Phase 10
export default function PublicTripPage(_props: {
  params: Promise<{ shareSlug: string }>;
}) {
  return (
    <div>
      <h1>Shared Itinerary</h1>
      <p>Public read-only view — built in Phase 10.</p>
    </div>
  );
}
