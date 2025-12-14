import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, Send, MicOff, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ResponseFormProps {
  promptId: string;
  onSubmit?: (content: string, type: "text" | "audio") => void;
}

export function ResponseForm({ promptId, onSubmit }: ResponseFormProps) {
  const [content, setContent] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!content.trim()) return;

    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (onSubmit) {
      onSubmit(content, "text");
    }

    toast({
      title: "Story shared!",
      description: "Your memory has been added to the family collection.",
    });

    setContent("");
    setIsSubmitting(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      toast({
        title: "Recording saved",
        description: "Your voice note is ready to share.",
      });
    } else {
      setIsRecording(true);
      toast({
        title: "Recording started",
        description: "Speak your story. Click again to stop.",
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card variant="warm">
        <CardHeader>
          <CardTitle className="text-xl">Share Your Story</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Write your memory, reflection, or response here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[150px] resize-none bg-background border-border focus:border-primary/50"
          />

          <div className="flex items-center justify-between gap-4">
            <Button
              variant={isRecording ? "destructive" : "outline"}
              size="lg"
              onClick={toggleRecording}
              className="gap-2"
            >
              {isRecording ? (
                <>
                  <MicOff className="w-4 h-4" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  Record Voice Note
                </>
              )}
            </Button>

            <Button
              variant="warm"
              size="lg"
              onClick={handleSubmit}
              disabled={!content.trim() || isSubmitting}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sharing...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Share Story
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
