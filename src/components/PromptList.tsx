import { useState } from "react";
import { motion } from "framer-motion";
import { getPromptsForTheme } from "@/lib/themes";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight, MessageCircle, User, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePromptResponseCounts } from "@/hooks/usePromptResponseCounts";
import { useCustomPrompts, CustomPrompt } from "@/hooks/useCustomPrompts";
import { AddPromptDialog } from "@/components/AddPromptDialog";
import { useAuth } from "@/contexts/AuthContext";
import { getThemeById } from "@/lib/themes";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface PromptListProps {
  themeId: string;
}

export function PromptList({ themeId }: PromptListProps) {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { toast } = useToast();
  const hardcodedPrompts = getPromptsForTheme(themeId);
  const { customPrompts, addCustomPrompt, deleteCustomPrompt } = useCustomPrompts(themeId);
  const { counts } = usePromptResponseCounts(themeId, customPrompts);
  const theme = getThemeById(themeId);
  
  const [promptToDelete, setPromptToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleAddPrompt = async (question: string) => {
    if (!profile?.id) {
      throw new Error("Must be logged in to add prompts");
    }
    await addCustomPrompt(question, profile.id);
  };

  const handleDeletePrompt = async () => {
    if (!promptToDelete) return;
    
    setIsDeleting(true);
    try {
      await deleteCustomPrompt(promptToDelete);
      toast({
        title: "Prompt deleted",
        description: "The prompt has been removed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete prompt. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setPromptToDelete(null);
    }
  };

  // Combine hardcoded and custom prompts
  const allPrompts = [
    ...hardcodedPrompts.map((p) => ({ ...p, isCustom: false as const, createdBy: null as string | null })),
    ...customPrompts.map((p) => ({ 
      id: p.id, 
      themeId: p.themeId, 
      question: p.question, 
      isCustom: true as const,
      authorName: p.authorName,
      createdBy: p.createdBy,
    })),
  ];

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-4"
      >
        {allPrompts.map((prompt, index) => {
          const responseCount = counts[prompt.id] || 0;
          const hasResponses = responseCount > 0;
          const isOwner = prompt.isCustom && profile?.id === prompt.createdBy;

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
                  <div className="flex items-center gap-2">
                    {isOwner && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setPromptToDelete(prompt.id);
                        }}
                        className="p-2 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete prompt"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!promptToDelete} onOpenChange={(open) => !open && setPromptToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this prompt?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the prompt and all its responses. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeletePrompt}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
