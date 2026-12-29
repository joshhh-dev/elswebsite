// Instant fallback for a Laundry Essentials item detail page while it awaits
// its Firestore read — mirrors LaundryEssentialsItemContent.js's layout
// (hero, then stacked Key Features / Advantages / Benefits sections) so
// there's no layout shift once the real content swaps in.
export default function LaundryEssentialsItemLoading() {
  return (
    <main className="relative flex flex-col overflow-hidden bg-white animate-pulse">
      <section className="relative pt-28 md:pt-36 pb-10 md:pb-16 px-6 md:px-12 lg:px-20 bg-gradient-to-br from-blue-50 via-white to-slate-50">
        <div className="max-w-6xl mx-auto relative">
          <div className="h-4 w-48 bg-gray-200 rounded mb-6" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="h-4 w-32 bg-gray-200 rounded mb-4" />
              <div className="h-10 w-3/4 bg-gray-200 rounded mb-3" />
              <div className="h-6 w-1/2 bg-gray-200 rounded mb-6" />
              <div className="space-y-3 mb-8">
                <div className="h-4 w-full bg-gray-200 rounded" />
                <div className="h-4 w-5/6 bg-gray-200 rounded" />
              </div>
              <div className="h-11 w-44 bg-gray-200 rounded-full" />
            </div>
            <div className="h-72 md:h-96 bg-gray-200/70 rounded-2xl" />
          </div>
        </div>
      </section>

      <section className="py-16 px-6 md:px-12 lg:px-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="h-4 w-28 bg-gray-200 rounded mb-3" />
          <div className="h-8 w-80 max-w-full bg-gray-200 rounded mb-8" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-4 w-full bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
