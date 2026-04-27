import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Conversation } from "@/hooks/useChat";
import ConversationList from "@/components/chat/ConversationList";
import ChatPanel from "@/components/chat/ChatPanel";
import AiChatPanel from "@/components/chat/AiChatPanel";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const MessagesPage = () => {
  const { user } = useAuth();
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [showAi, setShowAi] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const handleSelectConv = (conv: Conversation) => {
    setSelectedConv(conv);
    setShowAi(false);
    setMobileShowChat(true);
  };

  const handleSelectAi = () => {
    setSelectedConv(null);
    setShowAi(true);
    setMobileShowChat(true);
  };

  const getConvTitle = () => {
    if (!selectedConv) return "";
    if (selectedConv.title) return selectedConv.title;
    const other = selectedConv.participants?.find((p) => p.user_id !== user?.id);
    return other?.profile?.full_name || "Chat";
  };

  return (
    <main className="h-[calc(100vh-4rem)] flex bg-background">
      {/* Conversation list — hidden on mobile when chat is open */}
      <div className={`w-full md:w-80 md:border-r border-border md:block ${mobileShowChat ? "hidden" : "block"}`}>
        <ConversationList
          selectedId={selectedConv?.id || null}
          onSelect={handleSelectConv}
          onSelectAi={handleSelectAi}
          isAiSelected={showAi}
        />
      </div>

      {/* Chat panel */}
      <div className={`flex-1 flex flex-col ${!mobileShowChat ? "hidden md:flex" : "flex"}`}>
        {/* Mobile back button */}
        <div className="md:hidden border-b border-border p-2">
          <Button variant="ghost" size="sm" onClick={() => setMobileShowChat(false)}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
        </div>

        {showAi ? (
          <AiChatPanel />
        ) : (
          <ChatPanel conversationId={selectedConv?.id || null} conversationTitle={getConvTitle()} />
        )}
      </div>
    </main>
  );
};

export default MessagesPage;
