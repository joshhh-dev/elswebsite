"use client";

import { useState } from "react";
import { motion } from "framer-motion";

// Thin top-of-page progress bar, replayed on every route change by
// template.js (see (site)/template.js) remounting this component. Next.js
// App Router navigations are usually fast (RSC payload already prefetched),
// so this isn't a real network-progress tracker — it's a quick, satisfying
// "something happened" cue, same spirit as the nprogress/YouTube bar.
export default function RouteProgressBar() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ scaleX: 0, opacity: 1 }}
      animate={{ scaleX: 1, opacity: 0 }}
      transition={{
        scaleX: { duration: 0.45, ease: "easeOut" },
        opacity: { duration: 0.3, delay: 0.45 },
      }}
      onAnimationComplete={() => setVisible(false)}
      style={{ transformOrigin: "left" }}
      className="fixed top-0 left-0 w-full h-[3px] bg-brand-blue z-[100]"
    />
  );
}
