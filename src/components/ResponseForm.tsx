import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, Send, MicOff, Loader2, X, Play, Pause } from "lucide-react";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { MediaUpload, MediaFile } from "@/components/MediaUpload";

interface ResponseFormProps {
  promptId: string;
  onSubmitText: (content: string) => Promise<boolean>;
  onSubmitAudio: (audioBlob: Blob, mimeType?: string) => Promise<boolean>;
  onSubmitMedia?: (files: { file: File; type: "image" | "video" }[], textContent?: string) => Promise<boolean>;
}

export function ResponseForm({ promptId, onSubmitText, onSubmitAudio, onSubmitMedia }: ResponseFormProps) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const {
    isRecording,
    audioBlob,
    mimeType,
    startRecording,
    stopRecording,
    clearRecording,
    error: recordingError,
  } = useAudioRecorder();

  const handleTextSubmit = async () => {
    // If there are media files, use media submit
    if (mediaFiles.length > 0 && onSubmitMedia) {
      setIsSubmitting(true);
      const success = await onSubmitMedia(
        mediaFiles.map((f) => ({ file: f.file, type: f.type })),
        content
      );
      if (success) {
        setContent("");
        // Revoke object URLs
        mediaFiles.forEach((f) => URL.revokeObjectURL(f.preview));
        setMediaFiles([]);
      }
      setIsSubmitting(false);
      return;
    }

    // Otherwise, text-only submit
    if (!content.trim()) return;

    setIsSubmitting(true);
    const success = await onSubmitText(content);
    if (success) {
      setContent("");
    }
    setIsSubmitting(false);
  };

  const handleAudioSubmit = async () => {
    if (!audioBlob) return;

    setIsSubmitting(true);
    const success = await onSubmitAudio(audioBlob, mimeType || undefined);
    if (success) {
      clearRecording();
    }
    setIsSubmitting(false);
  };

  const toggleRecording = async () => {
    if (isRecording) {
      stopRecording();
    } else {
      await startRecording();
    }
  };

  const togglePlayback = () => {
    if (!audioBlob || !audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const hasContent = content.trim() || mediaFiles.length > 0;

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
          {/* Text input */}
          {!audioBlob && (
            <Textarea
              placeholder="Write your memory, reflection, or response here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[120px] resize-none bg-background border-border focus:border-primary/50"
              disabled={isRecording || isSubmitting}
            />
          )}

          {/* Media upload section */}
          {!audioBlob && !isRecording && onSubmitMedia && (
            <MediaUpload
              files={mediaFiles}
              onFilesChange={setMediaFiles}
              maxFiles={5}
              disabled={isSubmitting}
            />
          )}

          {/* Audio preview */}
          {audioBlob && (
            <div className="flex items-center gap-3 p-4 bg-secondary rounded-lg">
              <audio
                ref={audioRef}
                src={URL.createObjectURL(audioBlob)}
                onEnded={handleAudioEnded}
              />
              <Button
                variant="outline"
                size="icon"
                onClick={togglePlayback}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </Button>
              <span className="text-sm text-muted-foreground flex-1">
                Voice recording ready to share
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={clearRecording}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Recording error */}
          {recordingError && (
            <p className="text-sm text-destructive">{recordingError}</p>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Recording button */}
            {!audioBlob && mediaFiles.length === 0 && (
              <Button
                variant={isRecording ? "destructive" : "outline"}
                size="lg"
                onClick={toggleRecording}
                className="gap-2 w-full sm:w-auto"
                disabled={isSubmitting}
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
            )}

            {/* Spacer when no recording button */}
            {!audioBlob && mediaFiles.length > 0 && <div />}

            {/* Submit buttons */}
            {audioBlob ? (
              <Button
                variant="warm"
                size="lg"
                onClick={handleAudioSubmit}
                disabled={isSubmitting}
                className="gap-2 w-full sm:w-auto sm:ml-auto"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sharing...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Share Recording
                  </>
                )}
              </Button>
            ) : (
              <Button
                variant="warm"
                size="lg"
                onClick={handleTextSubmit}
                disabled={!hasContent || isSubmitting || isRecording}
                className="gap-2 w-full sm:w-auto sm:ml-auto"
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
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
