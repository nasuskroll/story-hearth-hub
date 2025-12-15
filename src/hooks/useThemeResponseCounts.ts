import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { prompts } from "@/lib/themes";

export function useThemeResponseCounts() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCounts() {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from("responses")
        .select("prompt_id");

      if (error) {
        console.error("Error fetching response counts:", error);
        setIsLoading(false);
        return;
      }

      // Create a map of promptId -> themeId
      const promptToTheme: Record<string, string> = {};
      prompts.forEach((p) => {
        promptToTheme[p.id] = p.themeId;
      });

      // Count responses per theme
      const themeCounts: Record<string, number> = {};
      data?.forEach((response) => {
        const themeId = promptToTheme[response.prompt_id];
        if (themeId) {
          themeCounts[themeId] = (themeCounts[themeId] || 0) + 1;
        }
      });

      setCounts(themeCounts);
      setIsLoading(false);
    }

    fetchCounts();
  }, []);

  return { counts, isLoading };
}
