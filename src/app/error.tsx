"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="panel mx-auto my-20 max-w-md">
      <h1 className="mb-4 text-2xl">Unable to load this page</h1>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
