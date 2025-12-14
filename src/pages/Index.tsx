import { Hero } from "@/components/Hero";
import { ThemeGrid } from "@/components/ThemeGrid";
import { Header } from "@/components/Header";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <ThemeGrid />
      
      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="container mx-auto max-w-6xl text-center">
          <p className="font-display text-lg text-foreground mb-2">
            Our Ordinary Family
          </p>
          <p className="text-sm text-muted-foreground">
            A place for our stories to live forever.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
