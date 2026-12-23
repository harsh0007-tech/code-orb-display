import { supabase } from "@/integrations/supabase/client";

const CHAT_MEDIA_BUCKET = "chat-media";
const CHAT_MEDIA_URL_MARKERS = [
  `/storage/v1/object/public/${CHAT_MEDIA_BUCKET}/`,
  `/storage/v1/object/sign/${CHAT_MEDIA_BUCKET}/`,
];

const getChatMediaPath = (mediaUrl: string): string | null => {
  if (!mediaUrl.startsWith("http://") && !mediaUrl.startsWith("https://")) {
    return mediaUrl.replace(/^\/+/, "");
  }

  try {
    const url = new URL(mediaUrl);
    const projectOrigin = new URL(import.meta.env.VITE_SUPABASE_URL).origin;
    if (url.origin !== projectOrigin) return null;

    const marker = CHAT_MEDIA_URL_MARKERS.find((candidate) => url.pathname.includes(candidate));
    if (!marker) return null;

    const markerIndex = url.pathname.indexOf(marker);
    return decodeURIComponent(url.pathname.slice(markerIndex + marker.length));
  } catch {
    return null;
  }
};

export const resolveChatMediaUrl = async (mediaUrl: string): Promise<string | null> => {
  const objectPath = getChatMediaPath(mediaUrl);
  if (!objectPath) return mediaUrl.startsWith("http") ? mediaUrl : null;

  const { data, error } = await supabase.storage
    .from(CHAT_MEDIA_BUCKET)
    .createSignedUrl(objectPath, 60 * 60);

  return error ? null : data.signedUrl;
};