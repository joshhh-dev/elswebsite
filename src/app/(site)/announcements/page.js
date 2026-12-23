import { adminDb } from "@/lib/firebaseAdmin";
import ContentBlock from "@/app/components/ContentBlock";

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
    posts = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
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

        {posts.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-gray-600">
            No announcements yet — check back soon.
          </div>
        ) : (
          <div className="flex flex-col gap-12">
            {posts.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 md:p-10 flex flex-col gap-5"
              >
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-black mb-1">
                    {post.title}
                  </h2>
                  <p className="text-sm text-gray-400">{formatDate(post.createdAt)}</p>
                </div>

                {(post.blocks || []).map((block, i) => (
                  <ContentBlock key={i} block={block} index={i} />
                ))}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
