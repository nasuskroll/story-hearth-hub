import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, Home, Shuffle, Users, BookMarked } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/themes", label: "Themes", icon: BookOpen },
    { path: "/random", label: "Random", icon: Shuffle },
    { path: "/family", label: "Family", icon: Users },
  ];

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border"
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <BookMarked className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display text-xl font-semibold text-foreground hidden sm:block">
              Our Ordinary Family
            </span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;

              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive ? "soft" : "ghost"}
                    size="sm"
                    className="gap-2"
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden md:inline">{item.label}</span>
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </motion.header>
  );
}
