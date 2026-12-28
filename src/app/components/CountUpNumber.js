"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, animate } from "framer-motion";

// Animates a stat string like "120,000+" or "1,500m²" counting up from 0 to
// its numeric value the first time it scrolls into view, preserving any
// non-numeric prefix/suffix (commas, "+", units) around the number.
export default function CountUpNumber({ value, duration = 1.6, className }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  const match = typeof value === "string" ? value.match(/^([^\d]*)([\d,]+)(.*)$/) : null;
  const [prefix, numStr, suffix] = match ? match.slice(1) : ["", "", ""];
  const target = match ? parseInt(numStr.replace(/,/g, ""), 10) : null;

  const [display, setDisplay] = useState(match ? `${prefix}0${suffix}` : value);

  useEffect(() => {
    if (!isInView || target === null) return;
    const controls = animate(0, target, {
      duration,
      ease: "easeOut",
      onUpdate(v) {
        setDisplay(`${prefix}${Math.round(v).toLocaleString("en-US")}${suffix}`);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInView]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
