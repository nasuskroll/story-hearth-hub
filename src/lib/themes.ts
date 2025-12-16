export interface Theme {
  id: string;
  title: string;
  description: string;
  icon: string;
  colorClass: string;
  bgClass: string;
}

export interface Prompt {
  id: string;
  themeId: string;
  question: string;
}

export const themes: Theme[] = [
  {
    id: "origins",
    title: "Where We Came From",
    description: "The places, people, and moments that shaped where we began",
    icon: "🏡",
    colorClass: "text-theme-origins",
    bgClass: "bg-theme-origins/10",
  },
  {
    id: "building",
    title: "How We Built a Life",
    description: "The decisions, dreams, and determination that created our home",
    icon: "🔨",
    colorClass: "text-theme-building",
    bgClass: "bg-theme-building/10",
  },
  {
    id: "work",
    title: "Work, Risk, and Luck",
    description: "The jobs, chances taken, and fortune (good and bad) along the way",
    icon: "💼",
    colorClass: "text-theme-work",
    bgClass: "bg-theme-work/10",
  },
  {
    id: "love",
    title: "Love and Partnership",
    description: "How we found each other and kept choosing each other",
    icon: "💕",
    colorClass: "text-theme-love",
    bgClass: "bg-theme-love/10",
  },
  {
    id: "family",
    title: "Raising a Family",
    description: "The chaos, joy, and lessons of bringing up the next generation",
    icon: "👨‍👩‍👧‍👦",
    colorClass: "text-theme-family",
    bgClass: "bg-theme-family/10",
  },
  {
    id: "hard",
    title: "The Hard Years",
    description: "The struggles that tested us and what we learned from them",
    icon: "🌧️",
    colorClass: "text-theme-hard",
    bgClass: "bg-theme-hard/10",
  },
  {
    id: "funny",
    title: "The Funny Years",
    description: "The moments that still make us laugh around the dinner table",
    icon: "😂",
    colorClass: "text-theme-funny",
    bgClass: "bg-theme-funny/10",
  },
  {
    id: "beliefs",
    title: "What We Believe",
    description: "The values, faith, and principles that guide our family",
    icon: "✨",
    colorClass: "text-theme-beliefs",
    bgClass: "bg-theme-beliefs/10",
  },
  {
    id: "again",
    title: "What We'd Do Again",
    description: "The choices we're proud of and would make all over",
    icon: "🔄",
    colorClass: "text-theme-again",
    bgClass: "bg-theme-again/10",
  },
  {
    id: "different",
    title: "What We'd Do Differently",
    description: "Honest reflections on paths not taken and lessons learned late",
    icon: "🪞",
    colorClass: "text-theme-different",
    bgClass: "bg-theme-different/10",
  },
  {
    id: "free",
    title: "Free Writing",
    description: "Share any story, memory, or thought—no prompt needed",
    icon: "✏️",
    colorClass: "text-theme-free",
    bgClass: "bg-theme-free/10",
  },
];

export const prompts: Prompt[] = [
  // Origins
  { id: "o1", themeId: "origins", question: "What's your earliest memory? What feelings come with it?" },
  { id: "o2", themeId: "origins", question: "Describe the house you grew up in. What did it smell like?" },
  { id: "o3", themeId: "origins", question: "What was your neighborhood like? Who were the characters?" },
  { id: "o4", themeId: "origins", question: "What did your parents do for work? What did you think of it as a kid?" },
  { id: "o5", themeId: "origins", question: "What's a family tradition from your childhood you still remember?" },
  
  // Building
  { id: "b1", themeId: "building", question: "When did you first feel like an adult? What made it click?" },
  { id: "b2", themeId: "building", question: "What was your first real job? What did you learn there?" },
  { id: "b3", themeId: "building", question: "Tell us about your first home together. What made it feel like yours?" },
  { id: "b4", themeId: "building", question: "What's a financial decision that shaped your life?" },
  { id: "b5", themeId: "building", question: "What did you give up to build the life you wanted?" },
  
  // Work
  { id: "w1", themeId: "work", question: "What's the hardest you ever worked? Was it worth it?" },
  { id: "w2", themeId: "work", question: "Tell us about a risk that paid off—or one that didn't." },
  { id: "w3", themeId: "work", question: "When did you get lucky? When did luck run out?" },
  { id: "w4", themeId: "work", question: "What job taught you the most about life?" },
  { id: "w5", themeId: "work", question: "Did you have a dream career? What happened to that dream?" },
  
  // Love
  { id: "l1", themeId: "love", question: "How did you two meet? What were your first impressions?" },
  { id: "l2", themeId: "love", question: "When did you know this was 'the one'?" },
  { id: "l3", themeId: "love", question: "What's a disagreement that made your relationship stronger?" },
  { id: "l4", themeId: "love", question: "What do you admire most about your partner today?" },
  { id: "l5", themeId: "love", question: "What's the secret to staying together?" },
  
  // Family
  { id: "f1", themeId: "family", question: "What surprised you most about becoming a parent?" },
  { id: "f2", themeId: "family", question: "What's a parenting moment you're really proud of?" },
  { id: "f3", themeId: "family", question: "What did you want your kids to learn that school couldn't teach?" },
  { id: "f4", themeId: "family", question: "How did having kids change your relationship?" },
  { id: "f5", themeId: "family", question: "What's something you wish you'd known before having kids?" },
  
  // Hard Years
  { id: "h1", themeId: "hard", question: "What was the hardest year of your life? How did you get through it?" },
  { id: "h2", themeId: "hard", question: "Tell us about a time you felt like giving up. What kept you going?" },
  { id: "h3", themeId: "hard", question: "How did you handle loss or grief as a family?" },
  { id: "h4", themeId: "hard", question: "What's a mistake you made that still teaches you today?" },
  { id: "h5", themeId: "hard", question: "What's something hard you're glad you went through?" },
  
  // Funny Years
  { id: "y1", themeId: "funny", question: "What's a story that always gets retold at family gatherings?" },
  { id: "y2", themeId: "funny", question: "What's the most ridiculous thing one of the kids did?" },
  { id: "y3", themeId: "funny", question: "Tell us about a vacation that went hilariously wrong." },
  { id: "y4", themeId: "funny", question: "What's an inside joke only our family would understand?" },
  { id: "y5", themeId: "funny", question: "Who's the family comedian? What's their best bit?" },
  
  // Beliefs
  { id: "e1", themeId: "beliefs", question: "What values did you want to pass on to your children?" },
  { id: "e2", themeId: "beliefs", question: "How has your faith or philosophy changed over time?" },
  { id: "e3", themeId: "beliefs", question: "What do you believe about forgiveness?" },
  { id: "e4", themeId: "beliefs", question: "What's something you believe now that you didn't 20 years ago?" },
  { id: "e5", themeId: "beliefs", question: "What do you hope people remember about this family?" },
  
  // Do Again
  { id: "a1", themeId: "again", question: "What decision are you most proud of?" },
  { id: "a2", themeId: "again", question: "What's a small choice that ended up changing everything?" },
  { id: "a3", themeId: "again", question: "What tradition would you start all over again?" },
  { id: "a4", themeId: "again", question: "What advice did you follow that really worked?" },
  { id: "a5", themeId: "again", question: "What's the best thing you ever said yes to?" },
  
  // Differently
  { id: "d1", themeId: "different", question: "What would you do differently if you could go back?" },
  { id: "d2", themeId: "different", question: "What did you learn too late?" },
  { id: "d3", themeId: "different", question: "Is there something you wish you'd said to someone?" },
  { id: "d4", themeId: "different", question: "What opportunity do you wish you'd taken?" },
  { id: "d5", themeId: "different", question: "What would you tell your younger self?" },
  
  // Free Writing
  { id: "free1", themeId: "free", question: "What's on your mind? Share any story, memory, or thought you'd like to preserve." },
];

export const getPromptsForTheme = (themeId: string): Prompt[] => {
  return prompts.filter((p) => p.themeId === themeId);
};

export const getThemeById = (themeId: string): Theme | undefined => {
  return themes.find((t) => t.id === themeId);
};

export const getRandomPrompt = (): Prompt => {
  return prompts[Math.floor(Math.random() * prompts.length)];
};
