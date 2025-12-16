import { motion } from "framer-motion";
import { BookOpen, Heart, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useFamilyMemberCount } from "@/hooks/useFamilyMemberCount";

export function Hero() {
  const navigate = useNavigate();
  const { count, isLoading } = useFamilyMemberCount();

  // Show up to 5 avatar circles
  const avatarCount = Math.min(count, 5);

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-6 py-16 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-3xl mx-auto text-center"
        >
          {/* Small badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-secondary px-4 py-2 rounded-full mb-8"
          >
            <Heart className="w-4 h-4 text-accent" />
            <span className="text-sm text-muted-foreground font-body">
              A private space for our family
            </span>
          </motion.div>

          {/* Main heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 text-balance leading-tight"
          >
            Our Ordinary Family
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="font-body text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto text-balance leading-relaxed"
          >
            A warm place to share stories, memories, and the moments that make 
            us who we are. No polish needed—just honest conversations.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button 
              variant="warm" 
              size="xl"
              onClick={() => navigate("/themes")}
              className="group"
            >
              <BookOpen className="w-5 h-5 group-hover:rotate-6 transition-transform" />
              Explore Stories
            </Button>
            <Button 
              variant="outline" 
              size="xl"
              onClick={() => navigate("/random")}
            >
              Answer a Random Prompt
            </Button>
          </motion.div>

          {/* Family indicator */}
          {!isLoading && count > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="mt-16 flex items-center justify-center gap-3"
            >
              <div className="flex -space-x-3">
                {Array.from({ length: avatarCount }).map((_, i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full bg-secondary border-2 border-background flex items-center justify-center"
                  >
                    <Users className="w-4 h-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
              <span className="text-muted-foreground font-body text-sm">
                {count} family member{count !== 1 ? 's' : ''} sharing stories
              </span>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}