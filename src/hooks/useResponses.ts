import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface MediaItem {
  url: string;
  type: "image" | "video";
  name: string;
}

export interface Response {
  id: string;
  prompt_id: string;
  author_id: string;
  content: string | null;
  type: "text" | "audio";
  audio_url: string | null;
  media_urls: MediaItem[] | null;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
  author?: {
    id: string;
    name: string;
    relationship: string;
    avatar_url: string | null;
  };
  replies?: Response[];
}

export function useResponses(promptId: string) {
  const [responses, setResponses] = useState<Response[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { profile } = useAuth();
  const { toast } = useToast();

  const fetchResponses = useCallback(async () => {
    if (!promptId) return;

    const { data, error } = await supabase
      .from("responses")
      .select(`
        *,
        author:profiles!author_id(id, name, relationship, avatar_url)
      `)
      .eq("prompt_id", promptId)
      .is("parent_id", null)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching responses:", error);
      return;
    }

    // Fetch replies for each response
    const responsesWithReplies = await Promise.all(
      (data || []).map(async (response) => {
        const { data: replies } = await supabase
          .from("responses")
          .select(`
            *,
            author:profiles!author_id(id, name, relationship, avatar_url)
          `)
          .eq("parent_id", response.id)
          .order("created_at", { ascending: true });

        return {
          ...response,
          media_urls: (response.media_urls as unknown as MediaItem[] | null) || null,
          replies: (replies || []).map((reply) => ({
            ...reply,
            media_urls: (reply.media_urls as unknown as MediaItem[] | null) || null,
          })),
        };
      })
    );

    setResponses(responsesWithReplies as unknown as Response[]);
    setIsLoading(false);
  }, [promptId]);

  useEffect(() => {
    fetchResponses();
  }, [fetchResponses]);

  const submitTextResponse = async (content: string) => {
    if (!profile) {
      toast({
        title: "Not logged in",
        description: "You need to be logged in to share a story.",
        variant: "destructive",
      });
      return false;
    }

    const { error } = await supabase.from("responses").insert({
      prompt_id: promptId,
      author_id: profile.id,
      content,
      type: "text",
    });

    if (error) {
      console.error("Error submitting response:", error);
      toast({
        title: "Error",
        description: "Failed to share your story. Please try again.",
        variant: "destructive",
      });
      return false;
    }

    toast({
      title: "Story shared!",
      description: "Your memory has been added to the family collection.",
    });

    fetchResponses();
    return true;
  };

  const submitAudioResponse = async (audioBlob: Blob, mimeType?: string) => {
    if (!profile) {
      toast({
        title: "Not logged in",
        description: "You need to be logged in to share a story.",
        variant: "destructive",
      });
      return false;
    }

    // Determine file extension based on MIME type
    const contentType = mimeType || audioBlob.type || "audio/webm";
    let extension = "webm";
    if (contentType.includes("mp4") || contentType.includes("m4a")) {
      extension = "m4a";
    } else if (contentType.includes("aac")) {
      extension = "aac";
    } else if (contentType.includes("ogg")) {
      extension = "ogg";
    } else if (contentType.includes("wav")) {
      extension = "wav";
    }

    // Upload audio to storage
    const fileName = `${profile.user_id}/${Date.now()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("voice-recordings")
      .upload(fileName, audioBlob, {
        contentType,
      });

    if (uploadError) {
      console.error("Error uploading audio:", uploadError);
      toast({
        title: "Error",
        description: "Failed to upload your recording. Please try again.",
        variant: "destructive",
      });
      return false;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from("voice-recordings")
      .getPublicUrl(fileName);

    // Save response
    const { error } = await supabase.from("responses").insert({
      prompt_id: promptId,
      author_id: profile.id,
      type: "audio",
      audio_url: urlData.publicUrl,
    });

    if (error) {
      console.error("Error submitting audio response:", error);
      toast({
        title: "Error",
        description: "Failed to share your recording. Please try again.",
        variant: "destructive",
      });
      return false;
    }

    toast({
      title: "Recording shared!",
      description: "Your voice note has been added to the family collection.",
    });

    fetchResponses();
    return true;
  };

  const updateTextResponse = async (responseId: string, content: string) => {
    if (!profile) {
      toast({
        title: "Not logged in",
        description: "You need to be logged in to edit a story.",
        variant: "destructive",
      });
      return false;
    }

    const { error } = await supabase
      .from("responses")
      .update({ content })
      .eq("id", responseId);

    if (error) {
      console.error("Error updating response:", error);
      toast({
        title: "Error",
        description: "Failed to update your story. Please try again.",
        variant: "destructive",
      });
      return false;
    }

    toast({
      title: "Story updated!",
      description: "Your changes have been saved.",
    });

    fetchResponses();
    return true;
  };

  const deleteResponse = async (responseId: string) => {
    if (!profile) {
      toast({
        title: "Not logged in",
        description: "You need to be logged in to delete a story.",
        variant: "destructive",
      });
      return false;
    }

    const { error } = await supabase
      .from("responses")
      .delete()
      .eq("id", responseId);

    if (error) {
      console.error("Error deleting response:", error);
      toast({
        title: "Error",
        description: "Failed to delete your story. Please try again.",
        variant: "destructive",
      });
      return false;
    }

    toast({
      title: "Story deleted",
      description: "Your story has been removed.",
    });

    fetchResponses();
    return true;
  };

  const submitMediaResponse = async (
    files: { file: File; type: "image" | "video" }[],
    textContent?: string
  ) => {
    if (!profile) {
      toast({
        title: "Not logged in",
        description: "You need to be logged in to share a story.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const mediaItems: MediaItem[] = [];

      // Upload each file to storage
      for (const { file, type } of files) {
        const extension = file.name.split(".").pop() || (type === "image" ? "jpg" : "mp4");
        const fileName = `${profile.user_id}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("story-media")
          .upload(fileName, file, {
            contentType: file.type,
          });

        if (uploadError) {
          console.error("Error uploading file:", uploadError);
          toast({
            title: "Error",
            description: `Failed to upload ${file.name}. Please try again.`,
            variant: "destructive",
          });
          return false;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from("story-media")
          .getPublicUrl(fileName);

        mediaItems.push({
          url: urlData.publicUrl,
          type,
          name: file.name,
        });
      }

      // Save response with media
      const { error } = await supabase.from("responses").insert([{
        prompt_id: promptId,
        author_id: profile.id,
        content: textContent?.trim() || null,
        type: "text",
        media_urls: mediaItems as unknown as undefined,
      }]);

      if (error) {
        console.error("Error submitting media response:", error);
        toast({
          title: "Error",
          description: "Failed to share your story. Please try again.",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Story shared!",
        description: "Your story has been added to the family collection.",
      });

      fetchResponses();
      return true;
    } catch (error) {
      console.error("Error in submitMediaResponse:", error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    responses,
    isLoading,
    submitTextResponse,
    submitAudioResponse,
    submitMediaResponse,
    updateTextResponse,
    deleteResponse,
    refetch: fetchResponses,
  };
}
