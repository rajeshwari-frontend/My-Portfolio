export default function Loading() {
  return (
    <main
      id="main"
      role="status"
      className="mx-auto my-24 max-w-4xl space-y-6 motion-safe:animate-pulse"
    >
      <span className="sr-only">Loading</span>
      <div className="h-10 w-1/2 rounded-xl bg-card" />
      <div className="h-56 rounded-xl bg-surface" />
    </main>
  );
}
