// Static search index for the header's search box — titles/labels of the
// site's hand-coded pages, reusing the same hrefs already defined in
// solutionsMenu.js (header dropdown) and Footer.js (footer columns) so this
// stays a single source of truth per link, not a third copy. Client-side
// only: this is a simple label-match search over known pages, not a search
// over CMS content (products/posts), which would need a server-side index.
import { SOLUTIONS_MENU } from "./solutionsMenu";

function flattenMenu(menu) {
  const out = [];
  menu.forEach((entry) => {
    if (entry.href) out.push({ label: entry.label, href: entry.href });
    if (entry.items) {
      entry.items.forEach((item) => out.push({ label: item.label, href: item.href }));
    }
  });
  return out;
}

export const SEARCH_INDEX = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/quick-links/about" },
  { label: "Contact Us", href: "/quick-links/contact" },
  { label: "Announcements", href: "/announcements" },
  { label: "Find a Dealer (RBPN)", href: "/rbpn" },
  ...flattenMenu(SOLUTIONS_MENU),
  { label: "Business Solutions", href: "/business-solutions" },
  { label: "Technical & After-Sales", href: "/technical-after-sales" },
  { label: "EMPOWER360", href: "/empower360" },
  { label: "My Urban Laundry (MULI)", href: "/muli" },
  { label: "Preventive Maintenance Program", href: "/quick-links/pms" },
  { label: "Articles", href: "/quick-links/article" },
  { label: "Laundry for Hospitality (HoReCa)", href: "/quick-links/horeca" },
  { label: "Laundry for Healthcare (Hospitals)", href: "/quick-links/hospitals" },
  { label: "Laundry for Spas, Gyms, and Salons", href: "/quick-links/spa" },
  { label: "Laundry for Firefighters", href: "/quick-links/firefighters" },
  { label: "Lagoon Professional", href: "/quick-links/lagoonP" },
];
