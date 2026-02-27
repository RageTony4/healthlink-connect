import { useConversations, Conversation, ConversationType } from "@/hooks/useChat";
import { useAuth } from "@/context/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Bot, User, Building2, Shield, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ConversationListProps {
  selectedId: string | null;
  onSelect: (conv: Conversation) => void;
  onSelectAi: () => void;
  isAiSelected: boolean;
}

const typeIcons: Record<ConversationType, typeof User> = {
  patient_doctor: User,
  patient_hospital: Building2,
  admin_super: Shield,
  ai_assistant: Bot,
};

const ConversationList = ({ selectedId, onSelect, onSelectAi, isAiSelected }: ConversationListProps) => {
  const { conversations, isLoading } = useConversations();
  const { user } = useAuth();

  const getTitle = (conv: Conversation) => {
    if (conv.title) return conv.title;
    const other = conv.participants?.find((p) => p.user_id !== user?.id);
    return other?.profile?.full_name || "Chat";
  };

  const getInitials = (conv: Conversation) => {
    const title = getTitle(conv);
    return title.charAt(0).toUpperCase();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-border">
        <h2 className="font-semibold text-foreground">Messages</h2>
      </div>

      <ScrollArea className="flex-1">
        {/* AI Assistant always at top */}
        <button
          onClick={onSelectAi}
          className={`w-full flex items-center gap-3 p-3 hover:bg-accent/50 transition-colors text-left ${isAiSelected ? "bg-accent" : ""}`}
        >
          <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center shrink-0">
            <Bot className="h-5 w-5 text-success" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm text-foreground">AI Health Assistant</p>
            <p className="text-xs text-muted-foreground truncate">Ask health questions anytime</p>
          </div>
        </button>

        {isLoading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : conversations.length === 0 ? (
          <p className="text-center text-xs text-muted-foreground py-6 px-3">
            No conversations yet. Start one from a hospital or doctor page.
          </p>
        ) : (
          conversations.map((conv) => {
            const Icon = typeIcons[conv.type] || User;
            return (
              <button
                key={conv.id}
                onClick={() => onSelect(conv)}
                className={`w-full flex items-center gap-3 p-3 hover:bg-accent/50 transition-colors text-left ${selectedId === conv.id ? "bg-accent" : ""}`}
              >
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {getInitials(conv)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm text-foreground truncate">{getTitle(conv)}</p>
                    {conv.last_message && (
                      <span className="text-[10px] text-muted-foreground shrink-0 ml-2">
                        {formatDistanceToNow(new Date(conv.last_message.created_at), { addSuffix: false })}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground truncate">
                      {conv.last_message?.content || "No messages yet"}
                    </p>
                    {(conv.unread_count || 0) > 0 && (
                      <Badge variant="default" className="h-5 min-w-[20px] text-[10px] shrink-0 ml-2">
                        {conv.unread_count}
                      </Badge>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </ScrollArea>
    </div>
  );
};

export default ConversationList;
