import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { MessageCircle, X, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import AiChatPanel from "@/components/chat/AiChatPanel";
import { motion, AnimatePresence } from "framer-motion";

const ChatWidget = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[360px] h-[70vh] sm:h-[500px] rounded-2xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-primary/5">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-success" />
                <span className="text-sm font-semibold text-foreground">AI Health Assistant</span>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-hidden">
              <AiChatPanel />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={() => setIsOpen(!isOpen)}
        size="icon"
        className="h-14 w-14 rounded-full shadow-lg shadow-primary/25 gradient-primary hover:opacity-90 transition-opacity"
      >
        {isOpen ? <X className="h-6 w-6 text-primary-foreground" /> : <MessageCircle className="h-6 w-6 text-primary-foreground" />}
      </Button>
    </div>
  );
};

export default ChatWidget;
