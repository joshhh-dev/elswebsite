"use client";

import { motion } from "framer-motion";
import RouteProgressBar from "../components/RouteProgressBar";

// Next.js remounts template.js (unlike layout.js) on every navigation within
// this route group, which is exactly what we want here: Header/Footer in
// layout.js stay mounted and don't refade, while this wrapper (and the
// progress bar) replay their entrance animation on every page change.
export default function SiteTemplate({ children }) {
  return (
    <>
      <RouteProgressBar />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </>
  );
}
