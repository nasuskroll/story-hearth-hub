import { motion } from "framer-motion";
import { getPromptsForTheme } from "@/lib/themes";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight, MessageCircle, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePromptResponseCounts } from "@/hooks/usePromptResponseCounts";
import { useCustomPrompts, CustomPrompt } from "@/hooks/useCustomPrompts";
import { AddPromptDialog } from "@/components/AddPromptDialog";
import { useAuth } from "@/contexts/AuthContext";
import { getThemeById } from "@/lib/themes";

interface PromptListProps {
  themeId: string;
}

export function PromptList({ themeId }: PromptListProps) {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const hardcodedPrompts = getPromptsForTheme(themeId);
  const { customPrompts, addCustomPrompt } = useCustomPrompts(themeId);
  const { counts } = usePromptResponseCounts(themeId, customPrompts);
  const theme = getThemeById(themeId);

  const handleAddPrompt = async (question: string) => {
    if (!profile?.id) {
      throw new Error("Must be logged in to add prompts");
    }
    await addCustomPrompt(question, profile.id);
  };

  // Combine hardcoded and custom prompts
  const allPrompts = [
    ...hardcodedPrompts.map((p) => ({ ...p, isCustom: false as const })),
    ...customPrompts.map((p) => ({ 
      id: p.id, 
      themeId: p.themeId, 
      question: p.question, 
      isCustom: true as const,
      authorName: p.authorName,
    })),
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      {allPrompts.map((prompt, index) => {
        const responseCount = counts[prompt.id] || 0;
        const hasResponses = responseCount > 0;

        return (
          <motion.div
            key={prompt.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05, duration: 0.4 }}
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
                  <div className="flex items-center gap-4 mt-2">
                    {hasResponses && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MessageCircle className="w-4 h-4" />
                        <span>{responseCount} response{responseCount !== 1 ? 's' : ''}</span>
                      </div>
                    )}
                    {prompt.isCustom && prompt.authorName && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="w-3 h-3" />
                        <span>Added by {prompt.authorName}</span>
                      </div>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </CardHeader>
            </Card>
          </motion.div>
        );
      })}

      {/* Add Prompt Button */}
      {profile && theme && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: allPrompts.length * 0.05 + 0.2 }}
          className="pt-4"
        >
          <AddPromptDialog onSubmit={handleAddPrompt} themeName={theme.title} />
        </motion.div>
      )}
    </motion.div>
  );
}
