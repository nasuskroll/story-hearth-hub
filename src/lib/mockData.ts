export interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  avatar?: string;
}

export interface Response {
  id: string;
  promptId: string;
  authorId: string;
  content: string;
  type: "text" | "audio";
  audioUrl?: string;
  createdAt: Date;
  replies?: Response[];
}

export const familyMembers: FamilyMember[] = [
  { id: "1", name: "Dad", relationship: "Father" },
  { id: "2", name: "Mom", relationship: "Mother" },
  { id: "3", name: "Sarah", relationship: "Daughter" },
  { id: "4", name: "Michael", relationship: "Son" },
  { id: "5", name: "Emma", relationship: "Daughter" },
  { id: "6", name: "Grandma Rose", relationship: "Grandmother" },
  { id: "7", name: "Uncle Tom", relationship: "Uncle" },
];

export const sampleResponses: Response[] = [
  {
    id: "r1",
    promptId: "o1",
    authorId: "1",
    content: "My earliest memory is sitting on our back porch in Ohio, watching fireflies with my father. He'd catch them in a mason jar, and the whole world felt magical. I couldn't have been more than four, but I remember the warmth of the summer air and the sound of crickets like it was yesterday.",
    type: "text",
    createdAt: new Date("2024-01-15"),
    replies: [
      {
        id: "r1-1",
        promptId: "o1",
        authorId: "3",
        content: "Dad, I didn't know you grew up in Ohio! I always thought you were from Michigan.",
        type: "text",
        createdAt: new Date("2024-01-16"),
      },
      {
        id: "r1-2",
        promptId: "o1",
        authorId: "1",
        content: "We moved when I was seven. Those Ohio years were short but sweet.",
        type: "text",
        createdAt: new Date("2024-01-16"),
      },
    ],
  },
  {
    id: "r2",
    promptId: "l1",
    authorId: "2",
    content: "We met at a coffee shop, of all places. He spilled his entire latte on my new coat—my favorite coat!—and was so flustered trying to apologize that I couldn't help but laugh. He insisted on paying for dry cleaning, wrote his number on a napkin. I still have that napkin somewhere.",
    type: "text",
    createdAt: new Date("2024-02-10"),
  },
  {
    id: "r3",
    promptId: "y1",
    authorId: "4",
    content: "The Thanksgiving turkey fire of 2008! Dad insisted on deep-frying the turkey and nearly burned down the garage. We ended up eating pizza and laughing until we cried. Best Thanksgiving ever.",
    type: "text",
    createdAt: new Date("2024-03-05"),
    replies: [
      {
        id: "r3-1",
        promptId: "y1",
        authorId: "1",
        content: "In my defense, the YouTube tutorial made it look easy.",
        type: "text",
        createdAt: new Date("2024-03-05"),
      },
    ],
  },
];

export const getResponsesForPrompt = (promptId: string): Response[] => {
  return sampleResponses.filter((r) => r.promptId === promptId);
};

export const getFamilyMemberById = (id: string): FamilyMember | undefined => {
  return familyMembers.find((m) => m.id === id);
};
