// Instant fallback for a ProLS item detail page while it awaits its
// Firestore read — mirrors ProlsItemContent.js's layout (back-link, image +
// text hero, then a "Still Have Questions?" band) so there's no layout
// shift once the real content swaps in.
export default function ProlsItemLoading() {
  return (
    <main className="relative flex flex-col overflow-hidden bg-white animate-pulse">
      <section className="pt-28 md:pt-36 pb-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto">
          <div className="h-4 w-56 bg-gray-200 rounded mb-6" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="bg-gray-50 rounded-2xl p-10 h-80" />
            <div>
              <div className="h-4 w-28 bg-gray-200 rounded mb-3" />
              <div className="h-9 w-3/4 bg-gray-200 rounded mb-4" />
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

      <section className="py-10 px-6 md:px-12 lg:px-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="bg-blue-50/60 rounded-2xl p-6 md:p-8 h-28" />
        </div>
      </section>
    </main>
  );
}
