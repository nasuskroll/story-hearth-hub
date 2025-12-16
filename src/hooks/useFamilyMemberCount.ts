import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useFamilyMemberCount() {
  const [count, setCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCount() {
      const { count, error } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });

      if (error) {
        console.error("Error fetching family member count:", error);
      } else {
        setCount(count || 0);
      }
      setIsLoading(false);
    }

    fetchCount();
  }, []);

  return { count, isLoading };
}
