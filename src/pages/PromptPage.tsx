import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Header } from "@/components/Header";
import { StoryThread } from "@/components/StoryThread";
import { ResponseForm } from "@/components/ResponseForm";
import { prompts, getThemeById } from "@/lib/themes";
import { useResponses } from "@/hooks/useResponses";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shuffle } from "lucide-react";

const PromptPage = () => {
  const { promptId } = useParams<{ promptId: string }>();
  const navigate = useNavigate();
  
  const prompt = prompts.find((p) => p.id === promptId);
  const theme = prompt ? getThemeById(prompt.themeId) : undefined;
  const { responses, isLoading, submitTextResponse, submitAudioResponse } = useResponses(promptId || "");

  const getRandomPromptId = () => {
    const otherPrompts = prompts.filter((p) => p.id !== promptId);
    const random = otherPrompts[Math.floor(Math.random() * otherPrompts.length)];
    return random.id;
  };

  if (!prompt || !theme) {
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
            {prompt.question}
          </h1>
        </motion.div>

        {/* Response form */}
        <div className="mb-12">
          <ResponseForm
            promptId={prompt.id}
            onSubmitText={submitTextResponse}
            onSubmitAudio={submitAudioResponse}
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
          <StoryThread responses={responses} isLoading={isLoading} />
        </motion.div>
      </div>
    </div>
  );
};

export default PromptPage;
