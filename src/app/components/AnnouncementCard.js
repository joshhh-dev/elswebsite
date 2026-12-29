"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ContentBlock from "@/app/components/ContentBlock";

// Long posts (more than this many blocks) start collapsed, with a
// "Read more" toggle — keeps the feed scannable once posts carry several
// images/paragraphs instead of forcing every post fully open.
const PREVIEW_BLOCK_COUNT = 2;

export default function AnnouncementCard({ post }) {
  const [expanded, setExpanded] = useState(false);
  const blocks = post.blocks || [];
  const hasMore = blocks.length > PREVIEW_BLOCK_COUNT;
  const previewBlocks = blocks.slice(0, PREVIEW_BLOCK_COUNT);
  const extraBlocks = hasMore ? blocks.slice(PREVIEW_BLOCK_COUNT) : [];

  return (
    <article
      className={`bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 md:p-10 flex flex-col gap-5 ${
        post.featured ? "ring-2 ring-brand-blue" : ""
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h2 className="text-2xl md:text-3xl font-bold text-black">{post.title}</h2>
          {post.featured && (
            <span className="bg-brand-blue text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              Featured
            </span>
          )}
          {post.isNew && (
            <span className="bg-brand-cyan text-brand-navy text-xs font-semibold px-2.5 py-1 rounded-full">
              New
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-400">
          <span>{post.formattedDate}</span>
          {post.category && (
            <>
              <span>&middot;</span>
              <span className="text-brand-blue font-medium">{post.category}</span>
            </>
          )}
        </div>
      </div>

      {previewBlocks.map((block, i) => (
        <ContentBlock key={i} block={block} index={i} />
      ))}

      <AnimatePresence initial={false}>
        {expanded && extraBlocks.length > 0 && (
          <motion.div
            key="extra-blocks"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="overflow-hidden flex flex-col gap-5"
          >
            {extraBlocks.map((block, i) => (
              <ContentBlock key={i} block={block} index={i + PREVIEW_BLOCK_COUNT} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {hasMore && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="self-start text-brand-blue font-semibold text-sm hover:underline"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </article>
  );
}
