import { useState } from "react";
import { Play } from "lucide-react";
import { ImageLightbox } from "./ImageLightbox";

export interface MediaItem {
  url: string;
  type: "image" | "video";
  name: string;
}

interface MediaGalleryProps {
  media: MediaItem[];
}

export function MediaGallery({ media }: MediaGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  
  if (!media || media.length === 0) return null;

  const images = media.filter((m) => m.type === "image");
  const videos = media.filter((m) => m.type === "video");

  const getGridCols = (count: number) => {
    if (count === 1) return "grid-cols-1";
    if (count === 2) return "grid-cols-2";
    return "grid-cols-2 sm:grid-cols-3";
  };

  const handleImageClick = (imageUrl: string) => {
    const imageIndex = images.findIndex((img) => img.url === imageUrl);
    if (imageIndex !== -1) {
      setLightboxIndex(imageIndex);
    }
  };

  return (
    <div className="space-y-3 mt-4">
      {/* Images */}
      {images.length > 0 && (
        <div className={`grid gap-2 ${getGridCols(images.length)}`}>
          {images.map((image, index) => (
            <div
              key={index}
              className="relative aspect-square rounded-lg overflow-hidden bg-secondary cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => handleImageClick(image.url)}
            >
              <img
                src={image.url}
                alt={image.name || `Image ${index + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      )}

      {/* Videos */}
      {videos.length > 0 && (
        <div className={`grid gap-2 ${getGridCols(videos.length)}`}>
          {videos.map((video, index) => (
            <div key={index} className="relative rounded-lg overflow-hidden bg-secondary">
              <video
                src={video.url}
                controls
                preload="metadata"
                className="w-full aspect-video object-contain bg-black"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <ImageLightbox
          images={images.map((img) => img.url)}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </div>
  );
}
