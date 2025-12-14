import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getRandomPrompt } from "@/lib/themes";
import { Header } from "@/components/Header";
import { Loader2 } from "lucide-react";

const RandomPromptPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const randomPrompt = getRandomPrompt();
    // Small delay for visual feedback
    const timer = setTimeout(() => {
      navigate(`/prompt/${randomPrompt.id}`, { replace: true });
    }, 500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground font-body">Finding a story for you...</p>
        </div>
      </div>
    </div>
  );
};

export default RandomPromptPage;
