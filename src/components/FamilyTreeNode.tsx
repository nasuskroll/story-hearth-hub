import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface FamilyTreeNodeProps {
  id: string;
  name: string;
  relationship: string;
  gender: string | null;
  isCurrentUser: boolean;
  index: number;
  generation: number;
}

export function FamilyTreeNode({
  name,
  relationship,
  gender,
  isCurrentUser,
  index,
  generation,
}: FamilyTreeNodeProps) {
  // Generate a consistent color based on gender or fallback
  const getAvatarColor = () => {
    if (gender === "male") return "bg-blue-100 text-blue-700";
    if (gender === "female") return "bg-pink-100 text-pink-700";
    return "bg-primary/10 text-primary";
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: generation * 0.15 + index * 0.05, duration: 0.3 }}
      className="flex flex-col items-center"
    >
      {/* Avatar */}
      <div
        className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center shadow-soft transition-transform hover:scale-105",
          getAvatarColor(),
          isCurrentUser && "ring-2 ring-primary ring-offset-2 ring-offset-background"
        )}
      >
        <span className="text-2xl font-display font-bold">
          {name.charAt(0).toUpperCase()}
        </span>
      </div>

      {/* Name */}
      <p className={cn(
        "font-display text-sm font-medium mt-2 text-center max-w-[100px] truncate",
        isCurrentUser ? "text-primary" : "text-foreground"
      )}>
        {name}
      </p>

      {/* Relationship */}
      <p className="text-xs text-muted-foreground text-center">
        {relationship}
      </p>

      {/* Gender warning */}
      {!gender && (
        <p className="text-xs text-amber-600 mt-0.5">Gender not set</p>
      )}
    </motion.div>
  );
}
