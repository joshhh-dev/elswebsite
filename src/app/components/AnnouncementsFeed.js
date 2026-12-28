"use client";

import { useMemo, useState } from "react";
import AnnouncementCard from "@/app/components/AnnouncementCard";

// Client wrapper around the (server-fetched) post list — handles the
// category filter and pinned/featured split, both of which need local
// interactive state the Server Component page itself can't hold.
export default function AnnouncementsFeed({ posts }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(() => {
    const set = new Set();
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [posts]);

  const pinned = posts.filter((p) => p.featured);
  const regular = posts.filter((p) => !p.featured);
  const filteredRegular =
    activeCategory === "All" ? regular : regular.filter((p) => p.category === activeCategory);

  if (posts.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-gray-600">
        No announcements yet — check back soon.
      </div>
    );
  }

  return (
    <>
      {pinned.length > 0 && (
        <div className="flex flex-col gap-8 mb-12">
          {pinned.map((post) => (
            <AnnouncementCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              activeCategory === "All"
                ? "bg-brand-blue text-white"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                activeCategory === cat
                  ? "bg-brand-blue text-white"
                  : "bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filteredRegular.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-gray-600">
          No announcements in this category yet.
        </div>
      ) : (
        <div className="flex flex-col gap-12">
          {filteredRegular.map((post) => (
            <AnnouncementCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </>
  );
}
