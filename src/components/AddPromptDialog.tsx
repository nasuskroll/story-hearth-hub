import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AddPromptDialogProps {
  onSubmit: (question: string) => Promise<void>;
  themeName: string;
}

export function AddPromptDialog({ onSubmit, themeName }: AddPromptDialogProps) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    const trimmed = question.trim();
    if (!trimmed) {
      toast({
        title: "Please enter a question",
        variant: "destructive",
      });
      return;
    }

    if (trimmed.length < 10) {
      toast({
        title: "Question is too short",
        description: "Please write at least 10 characters",
        variant: "destructive",
      });
      return;
    }

    if (trimmed.length > 500) {
      toast({
        title: "Question is too long",
        description: "Please keep it under 500 characters",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(trimmed);
      setQuestion("");
      setOpen(false);
      toast({
        title: "Prompt added!",
        description: "Your question has been added to this theme.",
      });
    } catch (error) {
      toast({
        title: "Failed to add prompt",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 w-full">
          <Plus className="w-4 h-4" />
          Add a Prompt
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a New Prompt</DialogTitle>
          <DialogDescription>
            Add a question to "{themeName}" that the family can answer.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Textarea
            placeholder="What question would you like to ask the family?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="min-h-[120px] resize-none"
            maxLength={500}
          />
          <p className="text-xs text-muted-foreground mt-2 text-right">
            {question.length}/500
          </p>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Adding..." : "Add Prompt"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
