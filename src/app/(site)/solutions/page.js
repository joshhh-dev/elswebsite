import Link from "next/link";
import Button from "@/app/components/Button";
import { SOLUTIONS_HOME_CARDS } from "@/lib/solutionsHome";

export const metadata = {
  title: "Solutions | ELS Philippines Inc.",
  description:
    "Explore ELS's full range of commercial laundry solutions — from business planning to equipment, installation, and after-sales support.",
};

// The front door for the 6 "Solutions" hub pages (see solutionsSequence.js —
// each of those pages' hero also has prev/next arrows cycling through this
// same set). Content/photos come from the Website_SolutionsHome Figma
// export — see solutionsHome.js.
export default function SolutionsPage() {
  return (
    <main className="relative flex flex-col overflow-hidden">
      <div className="bg-brand-navy">
        <section className="max-w-6xl mx-auto px-6 pt-28 md:pt-36 pb-10 md:pb-16 text-center">
          <p className="text-brand-blue text-sm font-semibold tracking-wide uppercase mb-4">
            Our Solutions
          </p>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
            Complete Laundry Solutions, Start to Finish
          </h1>
          <p className="text-base md:text-xl text-gray-300 max-w-2xl mx-auto">
            From business planning to equipment, installation, and after-sales support —
            explore how ELS helps your laundry business run smoothly.
          </p>
        </section>
      </div>

      <section className="relative py-16 px-6 md:px-12 lg:px-20 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {SOLUTIONS_HOME_CARDS.map((card) => (
            <Link
              key={card.slug}
              href={`/${card.slug}`}
              className="group relative rounded-3xl overflow-hidden h-[280px] md:h-[320px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={card.image}
                alt={card.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6 md:p-8 flex flex-col items-start gap-4">
                <h2 className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">
                  {card.title}
                </h2>
                <Button variant="secondary" size="sm" rounded="full" className="pointer-events-none">
                  Learn More
                </Button>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
