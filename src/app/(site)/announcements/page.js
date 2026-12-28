import { adminDb } from "@/lib/firebaseAdmin";
import AnnouncementsFeed from "@/app/components/AnnouncementsFeed";

export const metadata = {
  title: "Announcements | ELS Philippines Inc.",
  description: "Latest updates and announcements from ELS Philippines Inc.",
};

// Server Component — reads published posts directly via the Firebase Admin
// SDK (server-only, bypasses Firestore security rules, no client Firebase
// SDK needed here). Posts are authored in the RBPN Dealer Portal's admin
// "Posts" section and published to the same "elsphilippines" Firestore
// project. Filtering is a single-field query (status == "published") and
// sorting happens in JS afterwards, so no composite index is required.
export const revalidate = 0; // always fetch fresh — this is admin-controlled content

// Temporary: shows a "Coming Soon" placeholder in production only, so the
// real page (and local dev work on it) is untouched — flip this back to
// false once the page is ready to go live again.
const SHOW_COMING_SOON = process.env.NODE_ENV === "production";

function formatDate(timestamp) {
  if (!timestamp?.toDate) return "";
  return timestamp.toDate().toLocaleDateString("en-PH", {
    dateStyle: "long",
  });
}

export default async function AnnouncementsPage() {
  if (SHOW_COMING_SOON) {
    return (
      <main className="min-h-screen bg-gray-50 pt-40 md:pt-52 pb-20 px-5 md:px-12 lg:px-20 flex items-center">
        <div className="max-w-xl mx-auto text-center">
          <p className="text-sm font-semibold text-brand-blue uppercase tracking-wide mb-3">
            Coming Soon
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-brand-navy mb-4">
            Announcements
          </h1>
          <p className="text-gray-600">
            We&apos;re putting the finishing touches on this page. Check back
            soon for the latest updates from ELS Philippines Inc.
          </p>
        </div>
      </main>
    );
  }

  let posts = [];
  try {
    const snapshot = await adminDb.collection("posts").where("status", "==", "published").get();
    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    posts = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
      // Strip non-serializable Firestore Timestamp fields before handing
      // this off to the client-side feed component — only plain
      // values can cross the server/client boundary as props.
      .map((post) => ({
        id: post.id,
        title: post.title,
        blocks: post.blocks || [],
        category: post.category || "",
        featured: !!post.pinned,
        formattedDate: formatDate(post.createdAt),
        isNew: (post.createdAt?.toMillis?.() || 0) > now - SEVEN_DAYS_MS,
      }));
  } catch (err) {
    console.error("Failed to load announcements:", err);
  }

  return (
    <main className="min-h-screen bg-gray-50 pt-28 md:pt-36 pb-20 px-5 md:px-12 lg:px-20">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-brand-navy mb-3">Announcements</h1>
        <p className="text-gray-600 mb-10">
          Stay up to date with the latest news, product updates, and company
          announcements from ELS Philippines Inc.
        </p>

        <AnnouncementsFeed posts={posts} />
      </div>
    </main>
  );
}
