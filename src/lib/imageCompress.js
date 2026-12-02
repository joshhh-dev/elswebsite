// Client-side image compression, uploaded to Firebase Storage (Products and
// Posts/Announcements editors both use this) — returns a public download URL
// instead of embedding the bytes in Firestore. Either value is just a string
// in the data model (`{ type: "image", url, caption }`), so this never
// touched any rendering code.

import { storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

function resizeToCanvas(file, { maxWidth = 1200 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not read the image."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Raw-file ceiling before even attempting to compress — large enough for any
// realistic product/announcement photo, small enough to fail fast instead of
// hanging the browser on a huge image.
export const MAX_UPLOAD_SOURCE_BYTES = 15 * 1024 * 1024;

// `pathPrefix` picks which storage.rules path this lands under — "products"
// (dashboard Products editor: hero/item/block images) or "posts" (dashboard
// Posts/Announcements editor). Both rules are identical (public read,
// admin-only write); the split just keeps each editor's uploads in its own
// folder rather than one shared bucket of indistinguishable images.
export async function compressImageAndUpload(
  file,
  { maxWidth = 1200, quality = 0.8, pathPrefix = "products" } = {}
) {
  if (file.size > MAX_UPLOAD_SOURCE_BYTES) {
    throw new Error("That image is too large (max 15MB). Try a smaller file.");
  }
  const canvas = await resizeToCanvas(file, { maxWidth });
  const blob = await new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not compress the image."))),
      "image/jpeg",
      quality
    )
  );
  const path = `${pathPrefix}/${crypto.randomUUID()}.jpg`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob, { contentType: "image/jpeg" });
  return getDownloadURL(storageRef);
}
