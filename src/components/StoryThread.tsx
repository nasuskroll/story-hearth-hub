import { motion } from "framer-motion";
import { Response, getFamilyMemberById } from "@/lib/mockData";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, MessageCircle, Clock } from "lucide-react";
import { format } from "date-fns";

interface StoryThreadProps {
  responses: Response[];
}

function ResponseCard({ response, isReply = false }: { response: Response; isReply?: boolean }) {
  const author = getFamilyMemberById(response.authorId);

  return (
    <Card variant={isReply ? "default" : "warm"} className={isReply ? "ml-8 border-l-2 border-primary/20" : ""}>
      <CardContent className="pt-6">
        {/* Author info */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-semibold text-primary">
              {author?.name.charAt(0) || "?"}
            </span>
          </div>
          <div>
            <p className="font-semibold text-foreground">{author?.name || "Unknown"}</p>
            <p className="text-sm text-muted-foreground">{author?.relationship}</p>
          </div>
          <div className="ml-auto flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span>{format(response.createdAt, "MMM d, yyyy")}</span>
          </div>
        </div>

        {/* Content */}
        {response.type === "audio" ? (
          <div className="flex items-center gap-3 p-4 bg-secondary rounded-lg">
            <Mic className="w-5 h-5 text-primary" />
            <span className="text-muted-foreground">Voice recording</span>
            <button className="ml-auto px-3 py-1 bg-primary text-primary-foreground rounded-md text-sm">
              Play
            </button>
          </div>
        ) : (
          <p className="text-foreground leading-relaxed whitespace-pre-wrap">
            {response.content}
          </p>
        )}

        {/* Replies */}
        {response.replies && response.replies.length > 0 && (
          <div className="mt-6 space-y-4">
            {response.replies.map((reply) => (
              <ResponseCard key={reply.id} response={reply} isReply />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StoryThread({ responses }: StoryThreadProps) {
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
          <ResponseCard response={response} />
        </motion.div>
      ))}
    </motion.div>
  );
}
