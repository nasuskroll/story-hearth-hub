import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { themes, prompts } from "@/lib/themes";

export interface GalleryMediaItem {
  id: string;
  url: string;
  type: "image" | "video";
  source: "story" | "standalone";
  author: {
    id: string;
    name: string;
    avatar_url: string | null;
  };
  createdAt: string;
  // Story-specific
  promptId?: string;
  promptQuestion?: string;
  themeId?: string;
  themeTitle?: string;
  responseId?: string;
  // Standalone-specific
  caption?: string;
  takenAt?: string | null;
}

interface MediaUrlItem {
  url: string;
  type: "image" | "video";
  name?: string;
}

export function useGalleryMedia() {
  const [mediaItems, setMediaItems] = useState<GalleryMediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchGalleryMedia = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch responses with media
      const { data: responsesData, error: responsesError } = await supabase
        .from("responses")
        .select(`
          id,
          prompt_id,
          media_urls,
          created_at,
          author_id,
          profiles!responses_author_id_fkey (
            id,
            name,
            avatar_url
          )
        `)
        .not("media_urls", "eq", "[]")
        .order("created_at", { ascending: false });

      if (responsesError) throw responsesError;

      // Fetch standalone gallery items
      const { data: galleryData, error: galleryError } = await supabase
        .from("gallery_items")
        .select(`
          id,
          url,
          type,
          caption,
          taken_at,
          created_at,
          uploaded_by,
          profiles!gallery_items_uploaded_by_fkey (
            id,
            name,
            avatar_url
          )
        `)
        .order("created_at", { ascending: false });

      if (galleryError) throw galleryError;

      // Transform responses to gallery items
      const storyMediaItems: GalleryMediaItem[] = [];
      responsesData?.forEach((response) => {
        const rawMediaUrls = response.media_urls;
        if (!rawMediaUrls || !Array.isArray(rawMediaUrls)) return;
        
        const mediaUrls = rawMediaUrls as unknown as MediaUrlItem[];

        const prompt = prompts.find((p) => p.id === response.prompt_id);
        const theme = prompt ? themes.find((t) => t.id === prompt.themeId) : null;
        const profile = response.profiles as { id: string; name: string; avatar_url: string | null } | null;

        mediaUrls.forEach((media, index) => {
          if (media.type === "image" || media.type === "video") {
            storyMediaItems.push({
              id: `${response.id}-${index}`,
              url: media.url,
              type: media.type,
              source: "story",
              author: {
                id: profile?.id || "",
                name: profile?.name || "Unknown",
                avatar_url: profile?.avatar_url || null,
              },
              createdAt: response.created_at,
              promptId: response.prompt_id,
              promptQuestion: prompt?.question,
              themeId: prompt?.themeId,
              themeTitle: theme?.title,
              responseId: response.id,
            });
          }
        });
      });

      // Transform standalone items
      const standaloneItems: GalleryMediaItem[] =
        galleryData?.map((item) => {
          const profile = item.profiles as { id: string; name: string; avatar_url: string | null } | null;
          return {
            id: item.id,
            url: item.url,
            type: item.type as "image" | "video",
            source: "standalone" as const,
            author: {
              id: profile?.id || "",
              name: profile?.name || "Unknown",
              avatar_url: profile?.avatar_url || null,
            },
            createdAt: item.created_at,
            caption: item.caption || undefined,
            takenAt: item.taken_at,
          };
        }) || [];

      // Combine and sort by date
      const allMedia = [...storyMediaItems, ...standaloneItems].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setMediaItems(allMedia);
    } catch (error) {
      console.error("Error fetching gallery media:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteGalleryItem = async (itemId: string) => {
    const { error } = await supabase
      .from("gallery_items")
      .delete()
      .eq("id", itemId);

    if (error) throw error;
    await fetchGalleryMedia();
  };

  useEffect(() => {
    fetchGalleryMedia();
  }, [fetchGalleryMedia]);

  return {
    mediaItems,
    isLoading,
    refetch: fetchGalleryMedia,
    deleteGalleryItem,
  };
}
