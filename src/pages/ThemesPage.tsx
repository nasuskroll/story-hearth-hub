import { motion } from "framer-motion";
import { Header } from "@/components/Header";
import { ThemeGrid } from "@/components/ThemeGrid";

const ThemesPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="pt-8"
      >
        <ThemeGrid />
      </motion.div>
    </div>
  );
};

export default ThemesPage;
