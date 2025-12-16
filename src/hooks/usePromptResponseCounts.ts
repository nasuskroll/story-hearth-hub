import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getPromptsForTheme } from "@/lib/themes";
import { CustomPrompt } from "@/hooks/useCustomPrompts";

export function usePromptResponseCounts(themeId: string, customPrompts: CustomPrompt[] = []) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCounts() {
      setIsLoading(true);
      
      // Get all prompt IDs for this theme (hardcoded + custom)
      const themePrompts = getPromptsForTheme(themeId);
      const hardcodedIds = themePrompts.map((p) => p.id);
      const customIds = customPrompts.map((p) => p.id);
      const allPromptIds = [...hardcodedIds, ...customIds];

      if (allPromptIds.length === 0) {
        setCounts({});
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("responses")
        .select("prompt_id")
        .in("prompt_id", allPromptIds);

      if (error) {
        console.error("Error fetching prompt response counts:", error);
        setIsLoading(false);
        return;
      }

      // Count responses per prompt
      const promptCounts: Record<string, number> = {};
      // Initialize all prompts with 0
      allPromptIds.forEach((id) => {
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
  }, [themeId, customPrompts]);

  return { counts, isLoading };
}
