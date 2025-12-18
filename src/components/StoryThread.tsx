import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Response, MediaItem } from "@/hooks/useResponses";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, MessageCircle, Clock, Play, Pause, Pencil, Trash2, Check, X } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { MediaGallery } from "@/components/MediaGallery";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface StoryThreadProps {
  responses: Response[];
  isLoading?: boolean;
  onUpdateResponse?: (responseId: string, content: string) => Promise<boolean>;
  onDeleteResponse?: (responseId: string) => Promise<boolean>;
}

function AudioPlayer({ audioUrl }: { audioUrl: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlayback = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="flex items-center gap-3 p-4 bg-secondary rounded-lg">
      <audio
        ref={audioRef}
        src={audioUrl}
        onEnded={() => setIsPlaying(false)}
      />
      <Mic className="w-5 h-5 text-primary" />
      <span className="text-muted-foreground flex-1">Voice recording</span>
      <Button
        variant="default"
        size="sm"
        onClick={togglePlayback}
        className="gap-2"
      >
        {isPlaying ? (
          <>
            <Pause className="w-4 h-4" />
            Pause
          </>
        ) : (
          <>
            <Play className="w-4 h-4" />
            Play
          </>
        )}
      </Button>
    </div>
  );
}

interface ResponseCardProps {
  response: Response;
  isReply?: boolean;
  isOwner: boolean;
  onUpdate?: (responseId: string, content: string) => Promise<boolean>;
  onDelete?: (responseId: string) => Promise<boolean>;
  currentProfileId?: string;
}

function ResponseCard({ response, isReply = false, isOwner, onUpdate, onDelete, currentProfileId }: ResponseCardProps) {
  const author = response.author;
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(response.content || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!onUpdate || !editContent.trim()) return;
    setIsSaving(true);
    const success = await onUpdate(response.id, editContent.trim());
    setIsSaving(false);
    if (success) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditContent(response.content || "");
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    await onDelete(response.id);
  };

  const canEdit = isOwner && response.type === "text" && onUpdate;
  const canDelete = isOwner && onDelete;

  return (
    <Card variant={isReply ? "default" : "warm"} className={isReply ? "ml-8 border-l-2 border-primary/20" : ""}>
      <CardContent className="pt-6">
        {/* Author info */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-semibold text-primary">
              {author?.name?.charAt(0) || "?"}
            </span>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-foreground">{author?.name || "Unknown"}</p>
            <p className="text-sm text-muted-foreground">{author?.relationship}</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Edit/Delete buttons for owner */}
            {!isEditing && (canEdit || canDelete) && (
              <div className="flex items-center gap-1">
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                )}
                {canDelete && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this story?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This can't be undone. Your story will be permanently removed.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            )}
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{format(new Date(response.created_at), "MMM d, yyyy")}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        {response.type === "audio" && response.audio_url ? (
          <AudioPlayer audioUrl={response.audio_url} />
        ) : isEditing ? (
          <div className="space-y-3">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="min-h-[100px] resize-none"
              placeholder="Edit your story..."
            />
            <div className="flex items-center gap-2 justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancel}
                disabled={isSaving}
                className="gap-1"
              >
                <X className="w-4 h-4" />
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={isSaving || !editContent.trim()}
                className="gap-1"
              >
                <Check className="w-4 h-4" />
                {isSaving ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        ) : (
          <>
            {response.content && (
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {response.content}
              </p>
            )}
            {/* Media gallery */}
            {response.media_urls && response.media_urls.length > 0 && (
              <MediaGallery media={response.media_urls} />
            )}
          </>
        )}

        {/* Replies */}
        {response.replies && response.replies.length > 0 && (
          <div className="mt-6 space-y-4">
            {response.replies.map((reply) => (
              <ResponseCard
                key={reply.id}
                response={reply}
                isReply
                isOwner={currentProfileId === reply.author_id}
                onUpdate={onUpdate}
                onDelete={onDelete}
                currentProfileId={currentProfileId}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StoryThread({ responses, isLoading, onUpdateResponse, onDeleteResponse }: StoryThreadProps) {
  const { profile } = useAuth();

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading stories...</p>
      </div>
    );
  }

  if (responses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-12"
      >
        <div className="w-16 h-16 rounded-full bg-secondary mx-auto mb-4 flex items-center justify-center">
          <MessageCircle className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="font-display text-xl text-foreground mb-2">No stories yet</h3>
        <p className="text-muted-foreground">Be the first to share a memory!</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {responses.map((response, index) => (
        <motion.div
          key={response.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, duration: 0.4 }}
        >
          <ResponseCard
            response={response}
            isOwner={profile?.id === response.author_id}
            onUpdate={onUpdateResponse}
            onDelete={onDeleteResponse}
            currentProfileId={profile?.id}
          />
        </motion.div>
      ))}
    </motion.div>
  );
}
