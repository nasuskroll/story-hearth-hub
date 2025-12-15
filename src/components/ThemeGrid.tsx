import { motion } from "framer-motion";
import { themes, Theme } from "@/lib/themes";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useThemeResponseCounts } from "@/hooks/useThemeResponseCounts";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

interface ThemeCardProps {
  theme: Theme;
  count: number;
  onClick: () => void;
}

function ThemeCard({ theme, count, onClick }: ThemeCardProps) {
  return (
    <motion.div variants={item}>
      <Card
        variant="elevated"
        className="cursor-pointer group h-full"
        onClick={onClick}
      >
        <CardHeader className="space-y-3">
          <div className={`w-14 h-14 rounded-xl ${theme.bgClass} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300`}>
            {theme.icon}
          </div>
          <CardTitle className="text-xl group-hover:text-primary transition-colors">
            {theme.title}
          </CardTitle>
          <CardDescription className="text-base leading-relaxed">
            {theme.description}
          </CardDescription>
          <p className="text-sm text-muted-foreground font-medium">
            {count === 0 ? "No stories yet" : `${count} ${count === 1 ? "story" : "stories"}`}
          </p>
        </CardHeader>
      </Card>
    </motion.div>
  );
}

export function ThemeGrid() {
  const navigate = useNavigate();
  const { counts } = useThemeResponseCounts();

  return (
    <section className="py-20 px-6">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Stories by Theme
          </h2>
          <p className="font-body text-lg text-muted-foreground max-w-2xl mx-auto">
            Browse our family stories organized by the moments and lessons that matter most.
            Pick a theme that calls to you.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {themes.map((theme) => (
            <ThemeCard
              key={theme.id}
              theme={theme}
              count={counts[theme.id] || 0}
              onClick={() => navigate(`/theme/${theme.id}`)}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
