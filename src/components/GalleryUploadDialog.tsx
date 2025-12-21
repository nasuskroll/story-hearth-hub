import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaUpload } from "@/components/MediaUpload";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";

interface MediaFile {
  file: File;
  preview: string;
  type: "image" | "video";
}

interface GalleryUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function GalleryUploadDialog({
  open,
  onOpenChange,
  onSuccess,
}: GalleryUploadDialogProps) {
  const { profile } = useAuth();
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [caption, setCaption] = useState("");
  const [takenAt, setTakenAt] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async () => {
    if (!profile?.id || files.length === 0) return;

    setIsUploading(true);
    try {
      for (const mediaFile of files) {
        // Upload file to storage
        const fileExt = mediaFile.file.name.split(".").pop();
        const fileName = `${crypto.randomUUID()}.${fileExt}`;
        const filePath = `gallery/${profile.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("story-media")
          .upload(filePath, mediaFile.file);

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: urlData } = supabase.storage
          .from("story-media")
          .getPublicUrl(filePath);

        // Insert gallery item
        const { error: insertError } = await supabase
          .from("gallery_items")
          .insert({
            uploaded_by: profile.id,
            url: urlData.publicUrl,
            type: mediaFile.type,
            caption: caption || null,
            taken_at: takenAt || null,
          });

        if (insertError) throw insertError;
      }

      toast.success("Photos added to gallery!");
      setFiles([]);
      setCaption("");
      setTakenAt("");
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add to Gallery</DialogTitle>
          <DialogDescription>
            Upload photos or videos directly to the family gallery.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <MediaUpload
            files={files}
            onFilesChange={setFiles}
            maxFiles={10}
            disabled={isUploading}
          />

          <div className="space-y-2">
            <Label htmlFor="caption">Caption (optional)</Label>
            <Textarea
              id="caption"
              placeholder="Add a caption to describe this memory..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              disabled={isUploading}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="taken-at">Date Taken (optional)</Label>
            <Input
              id="taken-at"
              type="date"
              value={takenAt}
              onChange={(e) => setTakenAt(e.target.value)}
              disabled={isUploading}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isUploading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={files.length === 0 || isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Upload {files.length > 0 && `(${files.length})`}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
