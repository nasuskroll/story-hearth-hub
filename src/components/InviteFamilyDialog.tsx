import { useState } from "react";
import { motion } from "framer-motion";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Loader2, Mail, User, Users, Copy, Check, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const inviteSchema = z.object({
  email: z.string().trim().email("Please enter a valid email").max(255),
  name: z.string().trim().min(1, "Name is required").max(100),
  relationship: z.string().trim().min(1, "Relationship is required").max(50),
  gender: z.enum(["male", "female"], { required_error: "Please select a gender" }),
});

interface InviteFamilyDialogProps {
  trigger?: React.ReactNode;
}

export function InviteFamilyDialog({ trigger }: InviteFamilyDialogProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "">("");
  const [isLoading, setIsLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const { profile } = useAuth();
  const { toast } = useToast();

  const sendInviteEmail = async (inviteCodeValue: string) => {
    try {
      const signupUrl = "https://story-hearth-hub.lovable.app/auth?tab=signup";
      
      const { data, error } = await supabase.functions.invoke("send-invite-email", {
        body: {
          email: email.trim().toLowerCase(),
          name: name.trim(),
          inviteCode: inviteCodeValue,
          invitedByName: profile?.name || "A family member",
          signupUrl,
        },
      });

      if (error) throw error;
      
      if (data?.success) {
        setEmailSent(true);
        console.log("Invite email sent successfully");
      } else {
        console.error("Email send failed:", data?.error);
      }
    } catch (error) {
      console.error("Failed to send invite email:", error);
      // Don't show error toast - the invitation was still created
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = inviteSchema.safeParse({ email, name, relationship, gender: gender || undefined });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from("invitations")
        .insert({
          email: email.trim().toLowerCase(),
          name: name.trim(),
          relationship: relationship.trim(),
          gender: gender,
          invited_by: profile?.id,
        })
        .select("invite_code")
        .single();

      if (error) {
        if (error.code === "23505") {
          toast({
            title: "Already invited",
            description: "This email has already been invited to the family.",
            variant: "destructive",
          });
        } else {
          throw error;
        }
      } else {
        setInviteCode(data.invite_code);
        
        // Send the invite email
        await sendInviteEmail(data.invite_code);
        
        toast({
          title: "Invitation created!",
          description: `${name} has been invited to join the family.`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create invitation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyInvitation = async () => {
    if (inviteCode) {
      const signupUrl = "https://story-hearth-hub.lovable.app/auth?tab=signup";
      const inviterName = profile?.name || "A family member";
      
      const fullMessage = `Hi ${name}! 👋

${inviterName} has invited you to join Our Ordinary Family — a private space where we share stories, memories, and moments that matter.

Here's how to join:
1. Go to: ${signupUrl}
2. Click on "Have an invitation? Create an account"
3. Sign up using this email: ${email}
4. Enter your invite code: ${inviteCode}

We can't wait to hear your stories! 💛`;

      await navigator.clipboard.writeText(fullMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied!",
        description: "Full invitation copied to clipboard.",
      });
    }
  };

  const resetForm = () => {
    setEmail("");
    setName("");
    setRelationship("");
    setGender("");
    setInviteCode(null);
    setEmailSent(false);
    setErrors({});
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="warm" className="gap-2">
            <UserPlus className="w-4 h-4" />
            Invite Family Member
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Invite Family Member
          </DialogTitle>
          <DialogDescription>
            Send an invitation to add a new member to your family stories.
          </DialogDescription>
        </DialogHeader>

        {inviteCode ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <Card variant="warm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  Invitation Created!
                  {emailSent && <Send className="w-4 h-4 text-primary" />}
                </CardTitle>
                <CardDescription>
                  {emailSent 
                    ? `We've sent an email to ${name} with the invite code and signup link.`
                    : `Share this code with ${name} so they can join the family.`
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <code className="flex-1 p-3 bg-secondary rounded-lg font-mono text-sm break-all">
                    {inviteCode}
                  </code>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={copyInvitation}
                    className="shrink-0"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  {emailSent 
                    ? `The email was sent to ${email}. They can also use the code above to sign up.`
                    : `They'll need to use the email ${email} when signing up.`
                  }
                </p>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button variant="outline" onClick={resetForm} className="flex-1">
                Invite Another
              </Button>
              <Button variant="default" onClick={() => setOpen(false)} className="flex-1">
                Done
              </Button>
            </div>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="invite-name">Their Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="invite-name"
                  placeholder="e.g., Aunt Sarah"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10"
                  disabled={isLoading}
                />
              </div>
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="invite-relationship">Relationship</Label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="invite-relationship"
                  placeholder="e.g., Aunt, Cousin, Grandchild"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="pl-10"
                  disabled={isLoading}
                />
              </div>
              {errors.relationship && (
                <p className="text-sm text-destructive">{errors.relationship}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="invite-gender">Gender</Label>
              <Select value={gender} onValueChange={(value: "male" | "female") => setGender(value)} disabled={isLoading}>
                <SelectTrigger id="invite-gender">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
              {errors.gender && (
                <p className="text-sm text-destructive">{errors.gender}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="invite-email">Their Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="invite-email"
                  type="email"
                  placeholder="family@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  disabled={isLoading}
                />
              </div>
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email}</p>
              )}
            </div>

            <Button
              type="submit"
              variant="warm"
              size="lg"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating invitation...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Invitation
                </>
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
