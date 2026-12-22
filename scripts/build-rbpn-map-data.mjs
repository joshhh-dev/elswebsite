// Generates public/data/ph-rbpn-map.json — the Philippines province +
// Metro Manila city/municipality boundary data used by the interactive
// territory map on /rbpn, pre-joined to each polygon's RBPN dealer slug.
//
// Source boundaries: faeldon/philippines-json-maps (MIT-licensed scripts,
// https://github.com/faeldon/philippines-json-maps), built from PSGC data
// sourced from NAMRIA/PSA via OCHA's COD-AB (CC BY-IGO — attribution kept
// in this comment per that license).
//
// Re-run this script (`node scripts/build-rbpn-map-data.mjs`) whenever
// src/lib/rbpnDealers.js's `territories` change, to regenerate the map data.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import rewind from "@mapbox/geojson-rewind";
import { rbpnDealers } from "../src/lib/rbpnDealers.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.join(__dirname, "..", "public", "data", "ph-rbpn-map.json");

const RAW_BASE =
  "https://raw.githubusercontent.com/faeldon/philippines-json-maps/master/latest/geojson";

// All 18 regions' province/district-level files (lowres).
const REGION_CODES = [
  "100000000", "1000000000", "1100000000", "1200000000", "1300000000",
  "1400000000", "1600000000", "1700000000", "1800000000", "1900000000",
  "200000000", "300000000", "400000000", "500000000", "600000000",
  "700000000", "800000000", "900000000",
];

// NCR's 4 districts, split down to city/municipality level so Marikina,
// Quezon City, Pasig, Mandaluyong, and San Juan (which all sit inside the
// same "Second District" province-level polygon) can be colored separately.
const NCR_DISTRICT_CODES = ["1303900000", "1307400000", "1307500000", "1307600000"];

// 3 standalone highly-urbanized cities that aren't present as their own
// polygon at province level (they're nested inside their "mother province"'s
// municity file instead) but that our dealers' territories reference by name.
const HUC_OVERLAYS = [
  { provinceCode: "1102400000", cityName: "City of Davao" }, // Davao del Sur
  { provinceCode: "907300000", cityName: "City of Zamboanga" }, // Zamboanga del Sur
  { provinceCode: "1206300000", cityName: "City of General Santos" }, // South Cotabato
];

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

function norm(s) {
  return s.normalize("NFC").toLowerCase().trim().replace(/\s+/g, " ");
}

// Known spelling/format differences between rbpnDealers.js's `territories`
// strings and this dataset's official PSGC-derived names.
const ALIASES = {
  manila: "city of manila",
  mandaluyong: "city of mandaluyong",
  marikina: "city of marikina",
  pasig: "city of pasig",
  "san juan": "city of san juan",
  caloocan: "city of caloocan",
  malabon: "city of malabon",
  navotas: "city of navotas",
  valenzuela: "city of valenzuela",
  "las piñas": "city of las piñas",
  makati: "city of makati",
  muntinlupa: "city of muntinlupa",
  parañaque: "city of parañaque",
  taguig: "city of taguig",
  pasay: "pasay city",
  "pateros (municipality)": "pateros",
  "davao city": "city of davao",
  "zamboanga city": "city of zamboanga",
  "general santos city": "city of general santos",
  saranggani: "sarangani", // dealer data has a typo (double-g); keep accepting it here
};

async function main() {
  // 1. Province-level features (skip the 4 generic NCR placeholders; replaced below).
  const provinceFeatures = [];
  for (const code of REGION_CODES) {
    const url = `${RAW_BASE}/regions/lowres/provdists-region-${code}.0.001.json`;
    const d = await fetchJson(url);
    for (const feat of d.features) {
      if (feat.properties.adm2_en.includes("(Not a Province)")) continue;
      provinceFeatures.push({
        type: "Feature",
        properties: { name: feat.properties.adm2_en, level: "province" },
        geometry: feat.geometry,
      });
    }
  }

  // 2. NCR city/municipality-level features.
  const ncrFeatures = [];
  for (const code of NCR_DISTRICT_CODES) {
    const url = `${RAW_BASE}/provdists/lowres/municities-provdist-${code}.0.001.json`;
    const d = await fetchJson(url);
    for (const feat of d.features) {
      ncrFeatures.push({
        type: "Feature",
        properties: { name: feat.properties.adm3_en, level: "ncr-city" },
        geometry: feat.geometry,
      });
    }
  }

  // 3. Standalone HUC overlays.
  const hucFeatures = [];
  for (const { provinceCode, cityName } of HUC_OVERLAYS) {
    const url = `${RAW_BASE}/provdists/lowres/municities-provdist-${provinceCode}.0.001.json`;
    const d = await fetchJson(url);
    const feat = d.features.find((f) => f.properties.adm3_en === cityName);
    if (!feat) throw new Error(`HUC overlay not found: ${cityName} in ${provinceCode}`);
    hucFeatures.push({
      type: "Feature",
      properties: { name: feat.properties.adm3_en, level: "huc" },
      geometry: feat.geometry,
    });
  }

  const allFeatures = [...provinceFeatures, ...ncrFeatures, ...hucFeatures];

  // 4. Join each polygon to its RBPN dealer by territory name.
  const polyIndex = new Map();
  for (const feat of allFeatures) polyIndex.set(norm(feat.properties.name), feat);

  const unresolved = [];
  for (const dealer of rbpnDealers) {
    for (const territory of dealer.territories) {
      let key = norm(territory);
      if (ALIASES[key]) key = ALIASES[key];
      const feat = polyIndex.get(key);
      if (!feat) {
        unresolved.push(`${dealer.slug} :: "${territory}"`);
        continue;
      }
      if (feat.properties.dealerSlug && feat.properties.dealerSlug !== dealer.slug) {
        throw new Error(
          `Territory collision: "${territory}" claimed by both ${feat.properties.dealerSlug} and ${dealer.slug}`
        );
      }
      feat.properties.dealerSlug = dealer.slug;
    }
  }

  if (unresolved.length) {
    // "Naga" (naga dealer's home-base entry) has no own polygon — it's a
    // component city inside the already-claimed Camarines Sur polygon — so
    // it's expected and safe to ignore; anything else here is a real gap.
    const realGaps = unresolved.filter((u) => !u.endsWith('"Naga"'));
    if (realGaps.length) {
      console.error("Unresolved territories:", realGaps);
      throw new Error("Unresolved territories found — fix ALIASES or check rbpnDealers.js");
    }
  }

  const unclaimed = allFeatures.filter((f) => !f.properties.dealerSlug).map((f) => f.properties.name);
  console.log(`${allFeatures.length} polygons total, ${unclaimed.length} currently vacant:`, unclaimed);

  // Source polygons' rings are wound the opposite way d3-geo expects — left
  // as-is, every ring (even a tiny island) computes as "everything outside
  // this shape" (d3.geoArea ≈ 4π sr, the whole sphere), so every feature's
  // projected bounds collapse to the whole canvas. `true` here (not the
  // seemingly-more-standard `false`) is what empirically fixes it for this
  // dataset — verified via geoArea dropping from ~4π to each province's
  // actual tiny area after rewinding.
  const collection = rewind({ type: "FeatureCollection", features: allFeatures }, true);

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(collection));
  console.log("Wrote", OUT_PATH);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
