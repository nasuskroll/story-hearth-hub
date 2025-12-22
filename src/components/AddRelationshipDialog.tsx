import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { GitBranch, ArrowRight } from "lucide-react";

interface Profile {
  id: string;
  name: string;
}

interface AddRelationshipDialogProps {
  profiles: Profile[];
  onRelationshipAdded: () => void;
}

type RelationshipType = "parent" | "child" | "spouse" | "sibling" | "cousin" | "aunt_uncle" | "niece_nephew" | "grandparent" | "grandchild";

const relationshipLabels: Record<RelationshipType, string> = {
  parent: "is a parent of",
  child: "is a child of",
  spouse: "is married to",
  sibling: "is a sibling of",
  cousin: "is a cousin of",
  aunt_uncle: "is an aunt/uncle of",
  niece_nephew: "is a niece/nephew of",
  grandparent: "is a grandparent of",
  grandchild: "is a grandchild of",
};

export function AddRelationshipDialog({ profiles, onRelationshipAdded }: AddRelationshipDialogProps) {
  const { profile: currentUserProfile } = useAuth();
  const [open, setOpen] = useState(false);
  const [personId, setPersonId] = useState<string>("");
  const [relatedToId, setRelatedToId] = useState<string>("");
  const [relationshipType, setRelationshipType] = useState<RelationshipType | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!personId || !relatedToId || !relationshipType || !currentUserProfile?.id) {
      toast({
        title: "Missing fields",
        description: "Please select both people and a relationship type.",
        variant: "destructive",
      });
      return;
    }

    if (personId === relatedToId) {
      toast({
        title: "Invalid selection",
        description: "Please select two different people.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("family_relationships").insert({
        person_id: personId,
        related_to_id: relatedToId,
        relationship_type: relationshipType,
        created_by: currentUserProfile.id,
      });

      if (error) throw error;

      toast({
        title: "Relationship added",
        description: "The family relationship has been saved.",
      });

      // Reset form and close
      setPersonId("");
      setRelatedToId("");
      setRelationshipType("");
      setOpen(false);
      onRelationshipAdded();
    } catch (error: any) {
      console.error("Error adding relationship:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add relationship.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedPerson = profiles.find((p) => p.id === personId);
  const selectedRelatedTo = profiles.find((p) => p.id === relatedToId);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <GitBranch className="w-4 h-4" />
          Add Relationship
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Add Family Relationship</DialogTitle>
          <DialogDescription>
            Define how family members are related to each other.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Person 1 */}
          <div className="space-y-2">
            <Label htmlFor="person">First Person</Label>
            <Select value={personId} onValueChange={setPersonId}>
              <SelectTrigger id="person">
                <SelectValue placeholder="Select a family member" />
              </SelectTrigger>
              <SelectContent>
                {profiles.map((profile) => (
                  <SelectItem key={profile.id} value={profile.id}>
                    {profile.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Relationship Type */}
          <div className="space-y-2">
            <Label htmlFor="relationship">Relationship</Label>
            <Select
              value={relationshipType}
              onValueChange={(value) => setRelationshipType(value as RelationshipType)}
            >
              <SelectTrigger id="relationship">
                <SelectValue placeholder="Select relationship type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="parent">is a parent of</SelectItem>
                <SelectItem value="child">is a child of</SelectItem>
                <SelectItem value="spouse">is married to</SelectItem>
                <SelectItem value="sibling">is a sibling of</SelectItem>
                <SelectItem value="cousin">is a cousin of</SelectItem>
                <SelectItem value="aunt_uncle">is an aunt/uncle of</SelectItem>
                <SelectItem value="niece_nephew">is a niece/nephew of</SelectItem>
                <SelectItem value="grandparent">is a grandparent of</SelectItem>
                <SelectItem value="grandchild">is a grandchild of</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Person 2 */}
          <div className="space-y-2">
            <Label htmlFor="related-to">Second Person</Label>
            <Select value={relatedToId} onValueChange={setRelatedToId}>
              <SelectTrigger id="related-to">
                <SelectValue placeholder="Select a family member" />
              </SelectTrigger>
              <SelectContent>
                {profiles
                  .filter((p) => p.id !== personId)
                  .map((profile) => (
                    <SelectItem key={profile.id} value={profile.id}>
                      {profile.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {/* Preview */}
          {selectedPerson && relationshipType && selectedRelatedTo && (
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-sm text-muted-foreground">Preview:</p>
              <p className="font-medium flex items-center justify-center gap-2 mt-1">
                <span className="text-primary">{selectedPerson.name}</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground text-sm">
                  {relationshipLabels[relationshipType]}
                </span>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                <span className="text-primary">{selectedRelatedTo.name}</span>
              </p>
            </div>
          )}

          <Button
            onClick={handleSubmit}
            disabled={!personId || !relatedToId || !relationshipType || isSubmitting}
            className="w-full"
          >
            {isSubmitting ? "Saving..." : "Add Relationship"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
