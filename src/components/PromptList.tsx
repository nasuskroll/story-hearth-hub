import { motion } from "framer-motion";
import { getPromptsForTheme } from "@/lib/themes";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePromptResponseCounts } from "@/hooks/usePromptResponseCounts";

interface PromptListProps {
  themeId: string;
}

export function PromptList({ themeId }: PromptListProps) {
  const navigate = useNavigate();
  const prompts = getPromptsForTheme(themeId);
  const { counts } = usePromptResponseCounts(themeId);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      {prompts.map((prompt, index) => {
        const responseCount = counts[prompt.id] || 0;
        const hasResponses = responseCount > 0;

        return (
          <motion.div
            key={prompt.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
          >
            <Card
              variant="elevated"
              className="cursor-pointer group"
              onClick={() => navigate(`/prompt/${prompt.id}`)}
            >
              <CardHeader className="flex flex-row items-center justify-between py-5">
                <div className="flex-1 pr-4">
                  <CardTitle className="text-lg font-body font-normal leading-relaxed group-hover:text-primary transition-colors">
                    {prompt.question}
                  </CardTitle>
                  {hasResponses && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <MessageCircle className="w-4 h-4" />
                      <span>{responseCount} response{responseCount !== 1 ? 's' : ''}</span>
                    </div>
                  )}
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </CardHeader>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
