import { randomUUID } from "node:crypto";
import { getSupabase } from "./supabaseClient.js";

export const AVATARS_BUCKET = "avatars";

// The extension comes from the (validated) mimetype, never from the user supplied file name
const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

/**
 * Uploads a multer file object (`req.file`, in-memory) to the Supabase "avatars"
 * bucket and returns its public URL.
 *
 * @param {Express.Multer.File} file the file object from multer
 * @param {string} folder sub folder in the bucket (the coder's id)
 * @returns {Promise<string>} the public URL of the uploaded image
 */
export const uploadAvatarToSupabase = async (file, folder = "") => {
  if (!file || !file.buffer) {
    throw new Error("No file to upload.");
  }

  const supabase = getSupabase();
  const extension = EXTENSIONS[file.mimetype] || "bin";
  const fileName = `${Date.now()}-${randomUUID()}.${extension}`;
  const filePath = folder ? `${folder}/${fileName}` : fileName;

  const { error } = await supabase.storage
    .from(AVATARS_BUCKET)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new Error(`Supabase upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(AVATARS_BUCKET).getPublicUrl(filePath);
  return data?.publicUrl || "";
};
