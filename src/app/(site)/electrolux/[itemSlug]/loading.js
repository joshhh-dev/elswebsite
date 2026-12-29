// Instant fallback for an Electrolux item detail page while it awaits its
// Firestore read — mirrors ElectroluxItemContent.js's layout (hero image +
// text columns, then a two-column specs/dimensions grid) so there's no
// layout shift once the real content swaps in.
export default function ElectroluxItemLoading() {
  return (
    <main className="relative flex flex-col overflow-hidden bg-white animate-pulse">
      <section className="pt-28 md:pt-36 pb-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto">
          <div className="h-4 w-40 bg-gray-200 rounded mb-6" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="h-72 md:h-96 bg-gray-100 rounded-2xl" />
            <div>
              <div className="h-4 w-32 bg-gray-200 rounded mb-4" />
              <div className="h-10 w-3/4 bg-gray-200 rounded mb-3" />
              <div className="h-6 w-1/2 bg-gray-200 rounded mb-6" />
              <div className="space-y-3 mb-8">
                <div className="h-4 w-full bg-gray-200 rounded" />
                <div className="h-4 w-5/6 bg-gray-200 rounded" />
                <div className="h-4 w-2/3 bg-gray-200 rounded" />
              </div>
              <div className="h-11 w-44 bg-gray-200 rounded-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-6 md:px-12 lg:px-20 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i}>
              <div className="h-6 w-40 bg-gray-200 rounded mb-5" />
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((__, j) => (
                  <div key={j} className="h-4 w-full bg-gray-200 rounded" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
