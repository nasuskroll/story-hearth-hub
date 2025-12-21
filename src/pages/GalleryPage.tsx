import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Header } from "@/components/Header";
import { useGalleryMedia, GalleryMediaItem } from "@/hooks/useGalleryMedia";
import { GalleryUploadDialog } from "@/components/GalleryUploadDialog";
import { ImageLightbox } from "@/components/ImageLightbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Camera,
  Plus,
  Filter,
  Image as ImageIcon,
  Video,
  BookOpen,
  Upload,
  Loader2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";

export default function GalleryPage() {
  const { mediaItems, isLoading, refetch } = useGalleryMedia();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<"all" | "story" | "standalone">("all");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Get unique authors for filtering
  const authors = useMemo(() => {
    const authorMap = new Map<string, { id: string; name: string }>();
    mediaItems.forEach((item) => {
      if (!authorMap.has(item.author.id)) {
        authorMap.set(item.author.id, { id: item.author.id, name: item.author.name });
      }
    });
    return Array.from(authorMap.values());
  }, [mediaItems]);

  const [authorFilter, setAuthorFilter] = useState<string>("all");

  // Filter media items
  const filteredItems = useMemo(() => {
    return mediaItems.filter((item) => {
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (authorFilter !== "all" && item.author.id !== authorFilter) return false;
      return true;
    });
  }, [mediaItems, sourceFilter, authorFilter]);

  // Get only images for lightbox
  const imageItems = filteredItems.filter((item) => item.type === "image");
  const imageUrls = imageItems.map((item) => item.url);

  const handleImageClick = (item: GalleryMediaItem) => {
    const imageIndex = imageItems.findIndex((img) => img.id === item.id);
    if (imageIndex !== -1) {
      setCurrentImageIndex(imageIndex);
      setLightboxOpen(true);
    }
  };

  const stats = useMemo(() => {
    const images = mediaItems.filter((m) => m.type === "image").length;
    const videos = mediaItems.filter((m) => m.type === "video").length;
    const storyItems = mediaItems.filter((m) => m.source === "story").length;
    const standaloneItems = mediaItems.filter((m) => m.source === "standalone").length;
    return { images, videos, storyItems, standaloneItems };
  }, [mediaItems]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground mb-2">
                Family Gallery
              </h1>
              <p className="text-muted-foreground">
                All your family photos and videos in one place
              </p>
            </div>
            <Button onClick={() => setUploadDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Photos
            </Button>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-3 mb-6">
            <Badge variant="secondary" className="gap-1.5 py-1.5 px-3">
              <ImageIcon className="w-3.5 h-3.5" />
              {stats.images} Photos
            </Badge>
            <Badge variant="secondary" className="gap-1.5 py-1.5 px-3">
              <Video className="w-3.5 h-3.5" />
              {stats.videos} Videos
            </Badge>
            <Badge variant="outline" className="gap-1.5 py-1.5 px-3">
              <BookOpen className="w-3.5 h-3.5" />
              {stats.storyItems} from Stories
            </Badge>
            <Badge variant="outline" className="gap-1.5 py-1.5 px-3">
              <Upload className="w-3.5 h-3.5" />
              {stats.standaloneItems} Uploads
            </Badge>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="w-4 h-4" />
              Filter:
            </div>
            <Select value={sourceFilter} onValueChange={(v) => setSourceFilter(v as any)}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="story">From Stories</SelectItem>
                <SelectItem value="standalone">Uploads</SelectItem>
              </SelectContent>
            </Select>
            <Select value={authorFilter} onValueChange={setAuthorFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Family Member" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Members</SelectItem>
                {authors.map((author) => (
                  <SelectItem key={author.id} value={author.id}>
                    {author.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Gallery Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <Camera className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No photos yet</h3>
            <p className="text-muted-foreground mb-6">
              {sourceFilter === "all"
                ? "Start adding photos to your family gallery"
                : sourceFilter === "story"
                ? "No photos from stories yet. Add media to your story responses!"
                : "No uploaded photos yet. Click 'Add Photos' to upload some!"}
            </p>
            {sourceFilter !== "story" && (
              <Button onClick={() => setUploadDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Photo
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"
          >
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.02 }}
                className="group relative aspect-square rounded-lg overflow-hidden bg-muted cursor-pointer"
                onClick={() => item.type === "image" && handleImageClick(item)}
              >
                {item.type === "image" ? (
                  <img
                    src={item.url}
                    alt={item.caption || "Family photo"}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <video
                    src={item.url}
                    className="w-full h-full object-cover"
                    controls
                  />
                )}

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p className="text-white text-sm font-medium truncate">
                      {item.author.name}
                    </p>
                    <p className="text-white/70 text-xs">
                      {format(new Date(item.createdAt), "MMM d, yyyy")}
                    </p>
                    {item.source === "story" && item.promptId && (
                      <Link
                        to={`/prompt/${item.promptId}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-primary-foreground/90 text-xs underline mt-1 inline-block hover:text-white"
                      >
                        View Story →
                      </Link>
                    )}
                    {item.caption && (
                      <p className="text-white/80 text-xs mt-1 line-clamp-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>

                {/* Source badge */}
                <div className="absolute top-2 right-2">
                  <Badge
                    variant="secondary"
                    className="text-xs bg-black/50 text-white border-0 backdrop-blur-sm"
                  >
                    {item.source === "story" ? (
                      <BookOpen className="w-3 h-3" />
                    ) : (
                      <Upload className="w-3 h-3" />
                    )}
                  </Badge>
                </div>

                {/* Video indicator */}
                {item.type === "video" && (
                  <div className="absolute top-2 left-2">
                    <Badge
                      variant="secondary"
                      className="text-xs bg-black/50 text-white border-0 backdrop-blur-sm"
                    >
                      <Video className="w-3 h-3" />
                    </Badge>
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      {/* Upload Dialog */}
      <GalleryUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onSuccess={refetch}
      />

      {/* Lightbox */}
      {lightboxOpen && imageUrls.length > 0 && (
        <ImageLightbox
          images={imageUrls}
          currentIndex={currentImageIndex}
          onClose={() => setLightboxOpen(false)}
          onNavigate={setCurrentImageIndex}
        />
      )}
    </div>
  );
}
