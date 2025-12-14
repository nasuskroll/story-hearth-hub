import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Header } from "@/components/Header";
import { PromptList } from "@/components/PromptList";
import { getThemeById } from "@/lib/themes";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const ThemeDetailPage = () => {
  const { themeId } = useParams<{ themeId: string }>();
  const navigate = useNavigate();
  const theme = themeId ? getThemeById(themeId) : undefined;

  if (!theme) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 py-20 text-center">
          <h1 className="font-display text-3xl text-foreground">Theme not found</h1>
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
        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Button
            variant="ghost"
            onClick={() => navigate("/themes")}
            className="mb-8 gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Themes
          </Button>
        </motion.div>

        {/* Theme header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <div className={`w-20 h-20 rounded-2xl ${theme.bgClass} flex items-center justify-center text-4xl mb-6`}>
            {theme.icon}
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            {theme.title}
          </h1>
          <p className="font-body text-xl text-muted-foreground">
            {theme.description}
          </p>
        </motion.div>

        {/* Prompts */}
        <PromptList themeId={theme.id} />
      </div>
    </div>
  );
};

export default ThemeDetailPage;
