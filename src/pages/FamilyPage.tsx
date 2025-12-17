import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Header } from "@/components/Header";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InviteFamilyDialog } from "@/components/InviteFamilyDialog";
import { AddRelationshipDialog } from "@/components/AddRelationshipDialog";
import { EditGenderDialog } from "@/components/EditGenderDialog";
import { FamilyTree } from "@/components/FamilyTree";
import { supabase } from "@/integrations/supabase/client";
import { Users, Mail, Clock, CheckCircle, Pencil, GitBranch, LayoutGrid } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { useRelationshipCalculator } from "@/hooks/useRelationshipCalculator";

interface Profile {
  id: string;
  name: string;
  relationship: string;
  avatar_url: string | null;
  gender: string | null;
}

interface Invitation {
  id: string;
  name: string;
  relationship: string;
  email: string;
  used_at: string | null;
  created_at: string;
}

const FamilyPage = () => {
  const { profile: currentUserProfile } = useAuth();
  const { getRelationship, hasRelationships, graph, isLoading: relationshipsLoading, refetch: refetchRelationships } = useRelationshipCalculator();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingMember, setEditingMember] = useState<Profile | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "tree">("grid");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);

    const [profilesRes, invitationsRes] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: true }),
      supabase.from("invitations").select("*").order("created_at", { ascending: false }),
    ]);

    if (profilesRes.data) setProfiles(profilesRes.data);
    if (invitationsRes.data) setInvitations(invitationsRes.data);

    setIsLoading(false);
  };

  // Get viewer-relative relationship label for a member
  const getDisplayRelationship = (member: Profile): string => {
    if (!currentUserProfile?.id) return member.relationship;
    if (member.id === currentUserProfile.id) return "You";
    
    // Use calculated relationship if graph has data, otherwise fall back to stored relationship
    if (hasRelationships) {
      const isMale = member.gender === 'male';
      return getRelationship(currentUserProfile.id, member.id, isMale);
    }
    return member.relationship;
  };

  const pendingInvitations = invitations.filter((i) => !i.used_at);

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
          <p className="font-body text-xl text-muted-foreground max-w-xl mx-auto mb-8">
            The storytellers behind our memories. This is our circle—building a legacy together.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <InviteFamilyDialog />
            {profiles.length >= 2 && (
              <AddRelationshipDialog 
                profiles={profiles} 
                onRelationshipAdded={refetchRelationships} 
              />
            )}
          </div>
        </motion.div>

        {/* Active Family Members */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-semibold text-foreground flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" />
              Family Members ({profiles.length})
            </h2>
            
            {/* View Toggle */}
            {profiles.length > 0 && (
              <div className="flex gap-1 bg-muted rounded-lg p-1">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="gap-2"
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span className="hidden sm:inline">Grid</span>
                </Button>
                <Button
                  variant={viewMode === "tree" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("tree")}
                  className="gap-2"
                >
                  <GitBranch className="w-4 h-4" />
                  <span className="hidden sm:inline">Tree</span>
                </Button>
              </div>
            )}
          </div>
          
          {profiles.length === 0 ? (
            <Card className="text-center py-8">
              <CardHeader>
                <CardDescription>
                  No family members yet. Invite someone to get started!
                </CardDescription>
              </CardHeader>
            </Card>
          ) : viewMode === "tree" ? (
            <FamilyTree
              profiles={profiles}
              graph={graph}
              currentUserId={currentUserProfile?.id || null}
              getDisplayRelationship={getDisplayRelationship}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {profiles.map((member, index) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card variant="elevated" className="text-center relative group">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                      onClick={() => setEditingMember(member)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <CardHeader>
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <span className="text-2xl font-display font-bold text-primary">
                          {member.name.charAt(0)}
                        </span>
                      </div>
                      <CardTitle className="text-lg">{member.name}</CardTitle>
                      <CardDescription>
                        {getDisplayRelationship(member)}
                        {!member.gender && (
                          <span className="block text-xs text-amber-600 mt-1">
                            Gender not set
                          </span>
                        )}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Pending Invitations */}
        {pendingInvitations.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="font-display text-2xl font-semibold text-foreground mb-6 flex items-center gap-2">
              <Mail className="w-5 h-5 text-muted-foreground" />
              Pending Invitations ({pendingInvitations.length})
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingInvitations.map((invitation, index) => (
                <motion.div
                  key={invitation.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className="text-center border-dashed">
                    <CardHeader>
                      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                        <Mail className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <CardTitle className="text-lg text-muted-foreground">{invitation.name}</CardTitle>
                      <CardDescription>{invitation.relationship}</CardDescription>
                      <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mt-2">
                        <Clock className="w-3 h-3" />
                        Invited {format(new Date(invitation.created_at), "MMM d, yyyy")}
                      </div>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Edit Gender Dialog */}
        {editingMember && (
          <EditGenderDialog
            open={!!editingMember}
            onOpenChange={(open) => !open && setEditingMember(null)}
            memberId={editingMember.id}
            memberName={editingMember.name}
            currentGender={editingMember.gender}
            onSuccess={() => {
              fetchData();
              refetchRelationships();
            }}
          />
        )}
      </div>
    </div>
  );
};

export default FamilyPage;
