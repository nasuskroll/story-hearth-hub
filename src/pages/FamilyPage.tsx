import { motion } from "framer-motion";
import { Header } from "@/components/Header";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { familyMembers } from "@/lib/mockData";
import { Users } from "lucide-react";

const FamilyPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto max-w-4xl px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Users className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Our Family
          </h1>
          <p className="font-body text-xl text-muted-foreground max-w-xl mx-auto">
            The storytellers behind our memories. This is our circle—15 people 
            building a legacy together.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {familyMembers.map((member, index) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <Card variant="elevated" className="text-center">
                <CardHeader>
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <span className="text-2xl font-display font-bold text-primary">
                      {member.name.charAt(0)}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{member.name}</CardTitle>
                  <CardDescription>{member.relationship}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
          
          {/* Placeholder for more members */}
          {Array.from({ length: 15 - familyMembers.length }).map((_, index) => (
            <motion.div
              key={`placeholder-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (familyMembers.length + index) }}
            >
              <Card className="text-center border-dashed">
                <CardHeader>
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                    <span className="text-2xl text-muted-foreground">?</span>
                  </div>
                  <CardTitle className="text-lg text-muted-foreground">Invite Member</CardTitle>
                  <CardDescription>Pending invitation</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default FamilyPage;
