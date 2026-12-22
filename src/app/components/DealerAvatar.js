import Image from "next/image";

const COLORS = [
  "bg-brand-navy",
  "bg-brand-blue",
  "bg-brand-teal",
  "bg-blue-700",
];

function initialsOf(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/**
 * Circular dealer avatar. Renders the dealer's real logo when `logoSrc` is
 * supplied; otherwise falls back to a colored initials circle (several
 * dealers still have no real logo file supplied yet, so this avoids
 * broken-image icons for those). The colored circle background is kept even
 * when a logo is shown — some of the real logo files are light/white text on
 * a transparent background, which is unreadable on a plain white page.
 */
export default function DealerAvatar({ name, logoSrc, size = 100, className = "" }) {
  const colorIndex = name.charCodeAt(0) % COLORS.length;
  return (
    <div
      style={{ width: size, height: size }}
      className={`flex items-center justify-center overflow-hidden rounded-full text-white font-bold ${COLORS[colorIndex]} ${className}`}
    >
      {logoSrc ? (
        <Image
          src={logoSrc}
          alt={`${name} logo`}
          width={size}
          height={size}
          className="w-[80%] h-[80%] object-contain"
        />
      ) : (
        <span style={{ fontSize: size * 0.32 }}>{initialsOf(name)}</span>
      )}
    </div>
  );
}
