"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { geoMercator, geoPath } from "d3-geo";
import { rbpnDealers, getDealerBySlug } from "@/lib/rbpnDealers";

// Matches the `REGION_ACCENT` card-border colors on /rbpn so the map and the
// dealer cards read as one system. Hex values are Tailwind's own
// blue-500/green-500/amber-600/rose-500/purple-500/orange-500.
const REGION_FILL = {
  blue: "#3b82f6",
  green: "#22c55e",
  amber: "#d97706",
  rose: "#f43f5e",
  purple: "#a855f7",
  orange: "#f97316",
};
const VACANT_FILL = "#e2e8f0";
const VACANT_HOVER_FILL = "#cbd5e1";

const WIDTH = 760;
const HEIGHT = 1000;
const POPOVER_GAP = 16; // distance from the clicked point to the popover's edge
const EDGE_PADDING = 10; // keeps the popover from touching the map's own edges

export default function RbpnInteractiveMap() {
  const router = useRouter();
  const [geoData, setGeoData] = useState(null);
  const [hoveredSlug, setHoveredSlug] = useState(null);
  const [selected, setSelected] = useState(null); // { key, slug, centroid } | { key, vacant: true, name, centroid } | null
  const [anchor, setAnchor] = useState(null); // selected point in container-relative px, or null
  const [popoverPos, setPopoverPos] = useState(null); // measured, clamped { left, top }, or null until measured

  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const popoverRef = useRef(null);

  // Converts the selected province's `d3-geo` centroid (in the map's own
  // viewBox units) into a real on-screen pixel position relative to the
  // container, so the popover below can be placed right next to wherever the
  // user actually clicked instead of living in a separate fixed panel.
  useEffect(() => {
    function recompute() {
      if (!selected || !containerRef.current || !svgRef.current) {
        setAnchor(null);
        return;
      }
      const containerRect = containerRef.current.getBoundingClientRect();
      const svgRect = svgRef.current.getBoundingClientRect();
      const mapX = svgRect.left + (selected.centroid[0] / WIDTH) * svgRect.width;
      const mapY = svgRect.top + (selected.centroid[1] / HEIGHT) * svgRect.height;
      setAnchor({ x: mapX - containerRect.left, y: mapY - containerRect.top });
    }

    recompute();
    window.addEventListener("resize", recompute);
    return () => window.removeEventListener("resize", recompute);
  }, [selected]);

  // Once the popover is in the DOM at a provisional position, measure its
  // real size and clamp it so it never spills outside the map's own
  // container — flips to the point's left side if there's no room on the
  // right, and stays clear of the top/bottom edges. Runs before paint so the
  // user never sees the unclamped provisional position.
  useLayoutEffect(() => {
    if (!anchor || !popoverRef.current || !containerRef.current) {
      setPopoverPos(null);
      return;
    }
    const containerRect = containerRef.current.getBoundingClientRect();
    const { width, height } = popoverRef.current.getBoundingClientRect();

    let side = "right"; // popover sits to the right of the clicked point
    let left = anchor.x + POPOVER_GAP;
    if (left + width + EDGE_PADDING > containerRect.width) {
      left = anchor.x - POPOVER_GAP - width;
      side = "left"; // flipped — popover sits to the left of the point instead
    }
    left = Math.min(
      Math.max(left, EDGE_PADDING),
      Math.max(containerRect.width - width - EDGE_PADDING, EDGE_PADDING)
    );

    let top = anchor.y - height / 2;
    top = Math.min(
      Math.max(top, EDGE_PADDING),
      Math.max(containerRect.height - height - EDGE_PADDING, EDGE_PADDING)
    );

    setPopoverPos({ left, top, height, side });
  }, [anchor]);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/ph-rbpn-map.json")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setGeoData(data);
      })
      .catch(() => {
        if (!cancelled) setGeoData(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pathGenerator = useMemo(() => {
    if (!geoData) return null;
    const projection = geoMercator().fitSize([WIDTH, HEIGHT], geoData);
    return geoPath(projection);
  }, [geoData]);

  const selectedDealer = selected?.slug ? getDealerBySlug(selected.slug) : null;

  if (!geoData || !pathGenerator) {
    return (
      <div className="w-full aspect-[19/25] rounded-2xl bg-gray-100 animate-pulse flex items-center justify-center text-sm text-gray-400">
        Loading map…
      </div>
    );
  }

  function handlePick(feature) {
    const slug = feature.properties.dealerSlug;
    const key = slug || feature.properties.name;
    const name = feature.properties.name;
    const [cx, cy] = pathGenerator.centroid(feature);
    setSelected(
      slug
        ? { key, slug, name, centroid: [cx, cy] }
        : { key, vacant: true, name, centroid: [cx, cy] }
    );
  }

  // A standalone pill badge naming the clicked province — called out on its
  // own rather than as a plain inline text label, so it reads clearly at a
  // glance instead of blending into the rest of the card's text.
  const locationBadge = (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B2A5B]/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#0B2A5B] mb-2">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
      </svg>
      {selected?.name}
    </span>
  );

  // Only ever rendered while `selected` is truthy (see desktopPopover/
  // mobileSheet below), so the only two shapes possible are a matched dealer
  // or a vacant province — no "nothing selected" branch needed here.
  const infoContent = selectedDealer ? (
    <div>
      {locationBadge}
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        Regional Business Partner
      </p>
      <p className="text-lg font-bold text-gray-900">{selectedDealer.company}</p>
      <p className="text-sm text-gray-500 mt-1">
        {selectedDealer.contactPerson} · {selectedDealer.phone}
      </p>
      <button
        type="button"
        onClick={() => router.push(`/rbpn/${selectedDealer.slug}`)}
        className="mt-4 w-full rounded-full bg-[#0B2A5B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0B2A5B]/90 transition-colors"
      >
        View Dealer Page →
      </button>
    </div>
  ) : (
    <div>
      {locationBadge}
      <p className="text-sm text-gray-500">No RBPN partner assigned yet in this area.</p>
    </div>
  );

  // Desktop: a floating popover anchored right next to wherever the user
  // clicked, so the result is visible without looking away from the map —
  // no separate side panel or leader-line arrow needed anymore. Rendered
  // invisible for one frame while its real size is measured and clamped
  // (see the useLayoutEffect above), then revealed at its final position.
  // Mobile: unchanged `fixed` bottom sheet — a floating popover anchored to
  // a small touch point would too easily land off-screen or under a finger.
  //
  // `arrowTop` keeps the little callout tail pointed at the exact clicked
  // point even after the box's own top has been edge-clamped (e.g. a click
  // near the top of the map) — computed relative to the popover's own final
  // top, then clamped so the tail itself never renders outside the box.
  const arrowTop =
    anchor &&
    popoverPos &&
    Math.min(Math.max(anchor.y - popoverPos.top, 14), Math.max(popoverPos.height - 14, 14));

  const desktopPopover = (
    <AnimatePresence>
      {selected && anchor && (
        <motion.div
          key={selected.key}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          style={{
            left: popoverPos ? popoverPos.left : anchor.x + POPOVER_GAP,
            top: popoverPos ? popoverPos.top : anchor.y,
          }}
          className="hidden md:block absolute z-20 w-64"
        >
          <div
            ref={popoverRef}
            style={{ opacity: popoverPos ? 1 : 0 }}
            className="relative rounded-xl border border-gray-200 bg-white p-4 shadow-2xl transition-opacity duration-150"
          >
            {popoverPos && (
              <svg
                width="14"
                height="22"
                viewBox="0 0 14 22"
                aria-hidden="true"
                className="absolute pointer-events-none"
                style={
                  popoverPos.side === "right"
                    ? { left: -13, top: arrowTop - 11 }
                    : { right: -13, top: arrowTop - 11 }
                }
              >
                {popoverPos.side === "right" ? (
                  <path d="M14,0 L0,11 L14,22 Z" fill="#ffffff" stroke="#e5e7eb" />
                ) : (
                  <path d="M0,0 L14,11 L0,22 Z" fill="#ffffff" stroke="#e5e7eb" />
                )}
              </svg>
            )}
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Dismiss"
              className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              ✕
            </button>
            {infoContent}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const mobileSheet = (
    <AnimatePresence>
      {selected && (
        <motion.div
          key={selected.key}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="md:hidden fixed inset-x-3 bottom-3 z-40 rounded-xl border border-gray-200 bg-white p-4 shadow-2xl"
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="Dismiss"
            className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            ✕
          </button>
          {infoContent}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500 text-center">
        Click or tap a province on the map to see its RBPN partner.
      </p>

      <div ref={containerRef} className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Interactive map of RBPN partner territories across the Philippines"
        >
          {geoData.features.map((feature, i) => {
            const slug = feature.properties.dealerSlug;
            const key = slug || feature.properties.name;
            const dealer = slug ? rbpnDealers.find((d) => d.slug === slug) : null;
            const isHovered = key === hoveredSlug;
            const isSelected = key === selected?.key;
            // Everything stays a neutral gray by default — a province's real
            // region color only reveals itself once it's actually selected,
            // per the user's request. Hover gets its own slightly-darker gray
            // so the map still feels interactive before a click.
            const regionFill = dealer ? REGION_FILL[dealer.regionColor] || "#94a3b8" : null;
            const fill = isSelected && regionFill ? regionFill : isHovered ? VACANT_HOVER_FILL : VACANT_FILL;

            return (
              <path
                key={i}
                d={pathGenerator(feature)}
                fill={fill}
                stroke={isSelected ? "#0B2A5B" : "#ffffff"}
                strokeWidth={isSelected ? 2 : 0.75}
                className="cursor-pointer transition-[fill] duration-150"
                onMouseEnter={() => setHoveredSlug(key)}
                onMouseLeave={() => setHoveredSlug(null)}
                onClick={() => handlePick(feature)}
              >
                <title>{dealer ? `${feature.properties.name} — ${dealer.company}` : feature.properties.name}</title>
              </path>
            );
          })}

          {/* Drop-pin marker at the selected province's own centroid — a
              lightweight "game map" touch, and now also the thing the
              floating popover sits right next to. Static (no bounce) so it
              doesn't fight for attention with the popover's own tail arrow
              right beside it. */}
          {selected && (
            <g transform={`translate(${selected.centroid[0]}, ${selected.centroid[1] - 30})`}>
              <ellipse cx="0" cy="28" rx="7" ry="2.3" fill="#0B2A5B" opacity="0.25" />
              <path
                d="M0,27 C0,27 -12,13 -12,5 A12,12 0 1 1 12,5 C12,13 0,27 0,27 Z"
                fill="#0B2A5B"
                stroke="#ffffff"
                strokeWidth={1.6}
              />
              <circle cx="0" cy="5" r="4.3" fill="#ffffff" />
            </g>
          )}
        </svg>

        {desktopPopover}
        {mobileSheet}
      </div>
    </div>
  );
}
