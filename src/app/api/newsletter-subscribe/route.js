import { adminDb } from "@/lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  let email;
  try {
    ({ email } = await req.json());
  } catch (parseError) {
    console.error("Invalid request body:", parseError);
    return new Response(JSON.stringify({ success: false }), { status: 400 });
  }

  email = (email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return new Response(JSON.stringify({ success: false, error: "invalid_email" }), {
      status: 400,
    });
  }

  try {
    // Doc ID = email, so re-subscribing just refreshes the timestamp
    // instead of creating a duplicate entry.
    await adminDb.collection("newsletterSubscribers").doc(email).set(
      {
        email,
        subscribedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (firestoreError) {
    console.error("Firestore newsletter subscribe error:", firestoreError);
    return new Response(JSON.stringify({ success: false }), { status: 500 });
  }
}
