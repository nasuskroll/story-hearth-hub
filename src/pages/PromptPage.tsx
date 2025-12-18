import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Header } from "@/components/Header";
import { StoryThread } from "@/components/StoryThread";
import { ResponseForm } from "@/components/ResponseForm";
import { prompts, getThemeById, themes } from "@/lib/themes";
import { useResponses } from "@/hooks/useResponses";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shuffle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface PromptData {
  id: string;
  question: string;
  themeId: string;
  isCustom: boolean;
}

const PromptPage = () => {
  const { promptId } = useParams<{ promptId: string }>();
  const navigate = useNavigate();
  const [promptData, setPromptData] = useState<PromptData | null>(null);
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(true);
  
  // Check if this looks like a UUID (custom prompt) or hardcoded ID
  const isUUID = promptId && promptId.length === 36 && promptId.includes("-");

  useEffect(() => {
    async function loadPrompt() {
      setIsLoadingPrompt(true);

      if (!promptId) {
        setPromptData(null);
        setIsLoadingPrompt(false);
        return;
      }

      if (isUUID) {
        // Fetch from database
        const { data, error } = await supabase
          .from("custom_prompts")
          .select("id, question, theme_id")
          .eq("id", promptId)
          .maybeSingle();

        if (error || !data) {
          console.error("Error fetching custom prompt:", error);
          setPromptData(null);
        } else {
          setPromptData({
            id: data.id,
            question: data.question,
            themeId: data.theme_id,
            isCustom: true,
          });
        }
      } else {
        // Look up in hardcoded prompts
        const hardcoded = prompts.find((p) => p.id === promptId);
        if (hardcoded) {
          setPromptData({
            id: hardcoded.id,
            question: hardcoded.question,
            themeId: hardcoded.themeId,
            isCustom: false,
          });
        } else {
          setPromptData(null);
        }
      }

      setIsLoadingPrompt(false);
    }

    loadPrompt();
  }, [promptId, isUUID]);

  const theme = promptData ? getThemeById(promptData.themeId) : undefined;
  const { responses, isLoading, submitTextResponse, submitAudioResponse, submitMediaResponse, updateTextResponse, deleteResponse } = useResponses(promptId || "");

  const getRandomPromptId = () => {
    const otherPrompts = prompts.filter((p) => p.id !== promptId);
    const random = otherPrompts[Math.floor(Math.random() * otherPrompts.length)];
    return random.id;
  };

  if (isLoadingPrompt) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 py-20 text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!promptData || !theme) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 py-20 text-center">
          <h1 className="font-display text-3xl text-foreground">Prompt not found</h1>
          <Button variant="outline" onClick={() => navigate("/themes")} className="mt-4">
            Back to Themes
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto max-w-3xl px-6 py-12">
        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => navigate(`/theme/${theme.id}`)}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            {theme.title}
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(`/prompt/${getRandomPromptId()}`)}
            className="gap-2"
          >
            <Shuffle className="w-4 h-4" />
            Random Prompt
          </Button>
        </motion.div>

        {/* Theme badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${theme.bgClass} mb-6`}>
            <span>{theme.icon}</span>
            <span className="text-sm font-medium text-foreground">{theme.title}</span>
          </div>
        </motion.div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground leading-tight">
            {promptData.question}
          </h1>
        </motion.div>

        {/* Response form */}
        <div className="mb-12">
          <ResponseForm
            promptId={promptData.id}
            onSubmitText={submitTextResponse}
            onSubmitAudio={submitAudioResponse}
            onSubmitMedia={submitMediaResponse}
          />
        </div>

        {/* Existing responses */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="font-display text-2xl font-semibold text-foreground mb-6">
            Family Stories
          </h2>
          <StoryThread
            responses={responses}
            isLoading={isLoading}
            onUpdateResponse={updateTextResponse}
            onDeleteResponse={deleteResponse}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default PromptPage;
