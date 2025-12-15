import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getPromptsForTheme } from "@/lib/themes";

export function usePromptResponseCounts(themeId: string) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCounts() {
      setIsLoading(true);
      
      // Get all prompt IDs for this theme
      const themePrompts = getPromptsForTheme(themeId);
      const promptIds = themePrompts.map((p) => p.id);

      if (promptIds.length === 0) {
        setCounts({});
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("responses")
        .select("prompt_id")
        .in("prompt_id", promptIds);

      if (error) {
        console.error("Error fetching prompt response counts:", error);
        setIsLoading(false);
        return;
      }

      // Count responses per prompt
      const promptCounts: Record<string, number> = {};
      // Initialize all prompts with 0
      promptIds.forEach((id) => {
        promptCounts[id] = 0;
      });
      // Count actual responses
      data?.forEach((response) => {
        promptCounts[response.prompt_id] = (promptCounts[response.prompt_id] || 0) + 1;
      });

      setCounts(promptCounts);
      setIsLoading(false);
    }

    fetchCounts();
  }, [themeId]);

  return { counts, isLoading };
}
