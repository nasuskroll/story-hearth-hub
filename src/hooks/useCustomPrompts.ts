import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface CustomPrompt {
  id: string;
  themeId: string;
  question: string;
  createdBy: string;
  createdAt: string;
  authorName?: string;
}

export function useCustomPrompts(themeId: string) {
  const [customPrompts, setCustomPrompts] = useState<CustomPrompt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCustomPrompts() {
      setIsLoading(true);

      const { data, error } = await supabase
        .from("custom_prompts")
        .select(`
          id,
          theme_id,
          question,
          created_by,
          created_at,
          profiles!custom_prompts_created_by_fkey (name)
        `)
        .eq("theme_id", themeId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching custom prompts:", error);
        setIsLoading(false);
        return;
      }

      const formatted: CustomPrompt[] = (data || []).map((p: any) => ({
        id: p.id,
        themeId: p.theme_id,
        question: p.question,
        createdBy: p.created_by,
        createdAt: p.created_at,
        authorName: p.profiles?.name,
      }));

      setCustomPrompts(formatted);
      setIsLoading(false);
    }

    fetchCustomPrompts();
  }, [themeId]);

  const addCustomPrompt = async (question: string, profileId: string) => {
    const { data, error } = await supabase
      .from("custom_prompts")
      .insert({
        theme_id: themeId,
        question,
        created_by: profileId,
      })
      .select(`
        id,
        theme_id,
        question,
        created_by,
        created_at,
        profiles!custom_prompts_created_by_fkey (name)
      `)
      .single();

    if (error) {
      console.error("Error adding custom prompt:", error);
      throw error;
    }

    const newPrompt: CustomPrompt = {
      id: data.id,
      themeId: data.theme_id,
      question: data.question,
      createdBy: data.created_by,
      createdAt: data.created_at,
      authorName: (data as any).profiles?.name,
    };

    setCustomPrompts((prev) => [newPrompt, ...prev]);
    return newPrompt;
  };

  const deleteCustomPrompt = async (promptId: string) => {
    const { error } = await supabase
      .from("custom_prompts")
      .delete()
      .eq("id", promptId);

    if (error) {
      console.error("Error deleting custom prompt:", error);
      throw error;
    }

    setCustomPrompts((prev) => prev.filter((p) => p.id !== promptId));
  };

  return { customPrompts, isLoading, addCustomPrompt, deleteCustomPrompt };
}
