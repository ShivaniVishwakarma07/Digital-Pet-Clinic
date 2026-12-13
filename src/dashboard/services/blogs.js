import { supabase } from "../../lib/supabase.js";

// Uses the SAME `blogs` table and `blog-images` bucket as the public website pages (/Blogs, /blogs/:id),
// so anything saved here shows up on the website straight away.
const BUCKET = "blog-images";
export const MAX_IMAGE_MB = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function validateImage(file) {
  if (!ALLOWED_TYPES.includes(file.type))
    return "Please choose a JPG, PNG, WEBP or GIF image.";
  if (file.size > MAX_IMAGE_MB * 1024 * 1024)
    return `Image is too large. Maximum size is ${MAX_IMAGE_MB} MB.`;
  return "";
}

const NO_PERMISSION =
  "Supabase refused this change. Your account is not allowed to edit blogs yet – run the blogs admin-permission SQL (003) in Supabase.";

export async function listBlogs() {
  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
}

async function uploadImage(file) {
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `blogs/${Date.now()}-${safe}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type });
  if (error) throw new Error(`Image upload failed: ${error.message}`);
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// Best effort: a leftover file in storage is harmless, so never fail the whole action because of it.
async function removeImage(url) {
  const path = url?.split(`/${BUCKET}/`)[1]?.split("?")[0];
  if (!path) return;
  try {
    await supabase.storage.from(BUCKET).remove([decodeURIComponent(path)]);
  } catch {
    /* ignore */
  }
}

export async function saveBlog({
  id,
  title,
  tag,
  description,
  content,
  imageFile,
  currentImageUrl,
}) {
  let image_url = currentImageUrl || null;
  let uploaded = null;
  if (imageFile) {
    uploaded = await uploadImage(imageFile);
    image_url = uploaded;
  }

  const fields = {
    title: title.trim(),
    tag: tag.trim(),
    description: description.trim(),
    content: content.trim(),
    image_url,
  };
  try {
    const query = id
      ? supabase.from("blogs").update(fields).eq("id", id).select("id") // real update: keeps id + date
      : supabase.from("blogs").insert([fields]).select("id");
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    if (!data?.length) throw new Error(NO_PERMISSION);
  } catch (e) {
    if (uploaded) await removeImage(uploaded); // don't leave an orphan image behind
    throw e;
  }
  if (uploaded && currentImageUrl) await removeImage(currentImageUrl);
}

export async function removeBlog(blog) {
  const { data, error } = await supabase
    .from("blogs")
    .delete()
    .eq("id", blog.id)
    .select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error(NO_PERMISSION);
  await removeImage(blog.image_url);
}
