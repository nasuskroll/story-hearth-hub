import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus, Video, X, Loader2 } from "lucide-react";

export interface MediaFile {
  file: File;
  preview: string;
  type: "image" | "video";
}

interface MediaUploadProps {
  files: MediaFile[];
  onFilesChange: (files: MediaFile[]) => void;
  maxFiles?: number;
  disabled?: boolean;
}

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export function MediaUpload({ 
  files, 
  onFilesChange, 
  maxFiles = 5,
  disabled = false 
}: MediaUploadProps) {
  const [error, setError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, type: "image" | "video") => {
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    setError(null);
    const newFiles: MediaFile[] = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      
      // Check file count
      if (files.length + newFiles.length >= maxFiles) {
        setError(`Maximum ${maxFiles} files allowed`);
        break;
      }

      // Validate image types and size
      if (type === "image") {
        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
          setError("Please select JPG, PNG, GIF, or WebP images");
          continue;
        }
        if (file.size > MAX_IMAGE_SIZE) {
          setError("Images must be under 10MB");
          continue;
        }
      }

      // Validate video types and size
      if (type === "video") {
        if (!ACCEPTED_VIDEO_TYPES.includes(file.type)) {
          setError("Please select MP4, WebM, or MOV videos");
          continue;
        }
        if (file.size > MAX_VIDEO_SIZE) {
          setError("Videos must be under 50MB");
          continue;
        }
      }

      newFiles.push({
        file,
        preview: URL.createObjectURL(file),
        type,
      });
    }

    onFilesChange([...files, ...newFiles]);
    
    // Reset input
    event.target.value = "";
  };

  const removeFile = (index: number) => {
    const fileToRemove = files[index];
    URL.revokeObjectURL(fileToRemove.preview);
    onFilesChange(files.filter((_, i) => i !== index));
    setError(null);
  };

  const canAddMore = files.length < maxFiles;

  return (
    <div className="space-y-3">
      {/* File previews */}
      {files.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {files.map((file, index) => (
            <div key={index} className="relative group aspect-square rounded-lg overflow-hidden bg-secondary">
              {file.type === "image" ? (
                <img
                  src={file.preview}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <video
                  src={file.preview}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button
                  variant="destructive"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => removeFile(index)}
                  disabled={disabled}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              {file.type === "video" && (
                <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 rounded text-xs text-white">
                  Video
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Error message */}
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      {/* Upload buttons */}
      {canAddMore && (
        <div className="flex items-center gap-2">
          <input
            ref={imageInputRef}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            multiple
            className="hidden"
            onChange={(e) => handleFileSelect(e, "image")}
            disabled={disabled}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept={ACCEPTED_VIDEO_TYPES.join(",")}
            className="hidden"
            onChange={(e) => handleFileSelect(e, "video")}
            disabled={disabled}
          />
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => imageInputRef.current?.click()}
            disabled={disabled}
            className="gap-2"
          >
            <ImagePlus className="w-4 h-4" />
            Add Photo
          </Button>
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => videoInputRef.current?.click()}
            disabled={disabled}
            className="gap-2"
          >
            <Video className="w-4 h-4" />
            Add Video
          </Button>
          
          <span className="text-xs text-muted-foreground ml-auto">
            {files.length}/{maxFiles}
          </span>
        </div>
      )}
    </div>
  );
}
