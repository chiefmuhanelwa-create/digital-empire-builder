import { supabaseAdmin } from "@/integrations/supabase/client.server";

// products.download_path holds one of two things: a key in the private
// `product-files` bucket, or (for a few older products) a full https link such as a
// Google Drive share. Signing a full link as a bucket key fails, so a buyer of those
// products got no file. A link is handed back as-is; a key is signed.
export async function resolveDownloadUrl(
  downloadPath: string,
  expiresInSeconds: number,
): Promise<string | null> {
  if (/^https?:\/\//i.test(downloadPath)) return downloadPath;
  const { data, error } = await supabaseAdmin.storage
    .from("product-files")
    .createSignedUrl(downloadPath, expiresInSeconds);
  if (error) return null;
  return data.signedUrl;
}
