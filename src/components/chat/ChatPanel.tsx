import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useMessages, useSendMessage, useUploadChatFile, Message } from "@/hooks/useChat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Paperclip, Image as ImageIcon, Loader2, Check, CheckCheck } from "lucide-react";
import { format } from "date-fns";
import { toast } from "@/hooks/use-toast";

interface ChatPanelProps {
  conversationId: string | null;
  conversationTitle?: string;
}

const ChatPanel = ({ conversationId, conversationTitle }: ChatPanelProps) => {
  const { user } = useAuth();
  const { messages, isLoading } = useMessages(conversationId);
  const sendMessage = useSendMessage();
  const uploadFile = useUploadChatFile();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !conversationId) return;
    const text = input.trim();
    setInput("");
    try {
      await sendMessage.mutateAsync({ conversationId, content: text });
    } catch {
      toast({ title: "Failed to send message", variant: "destructive" });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !conversationId) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 10MB", variant: "destructive" });
      return;
    }
    try {
      const { url, name } = await uploadFile.mutateAsync(file);
      const isImage = file.type.startsWith("image/");
      await sendMessage.mutateAsync({
        conversationId,
        content: isImage ? "" : name,
        messageType: isImage ? "image" : "file",
        fileUrl: url,
        fileName: name,
      });
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    }
    e.target.value = "";
  };

  if (!conversationId) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <p>Select a conversation to start chatting</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {conversationTitle && (
        <div className="px-4 py-3 border-b border-border bg-card/50">
          <h3 className="font-semibold text-foreground text-sm">{conversationTitle}</h3>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : messages.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-8">No messages yet. Say hello!</p>
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} isOwn={msg.sender_id === user?.id} />)
        )}
      </div>

      <div className="p-3 border-t border-border bg-card/50">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-2">
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*,.pdf,.doc,.docx" />
          <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={() => fileInputRef.current?.click()} disabled={uploadFile.isPending}>
            {uploadFile.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
          </Button>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 h-10"
            disabled={sendMessage.isPending}
          />
          <Button type="submit" size="icon" className="shrink-0" disabled={!input.trim() || sendMessage.isPending}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};

const MessageBubble = ({ message, isOwn }: { message: Message; isOwn: boolean }) => {
  const initials = (message.sender_profile?.full_name || "?").charAt(0).toUpperCase();

  return (
    <div className={`flex gap-2 ${isOwn ? "flex-row-reverse" : "flex-row"}`}>
      {!isOwn && (
        <Avatar className="h-7 w-7 shrink-0 mt-1">
          <AvatarFallback className="text-xs bg-primary/10 text-primary">{initials}</AvatarFallback>
        </Avatar>
      )}
      <div className={`max-w-[75%] ${isOwn ? "items-end" : "items-start"}`}>
        {!isOwn && message.sender_profile && (
          <p className="text-xs text-muted-foreground mb-0.5 px-1">{message.sender_profile.full_name}</p>
        )}
        <div className={`rounded-2xl px-3 py-2 text-sm ${isOwn ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted text-foreground rounded-bl-md"}`}>
          {message.message_type === "image" && message.file_url && (
            <img src={message.file_url} alt={message.file_name || "Image"} className="rounded-lg max-w-[240px] mb-1" />
          )}
          {message.message_type === "file" && message.file_url && (
            <a href={message.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 underline">
              <Paperclip className="h-3 w-3" /> {message.file_name || "File"}
            </a>
          )}
          {message.content && <p className="whitespace-pre-wrap">{message.content}</p>}
        </div>
        <div className={`flex items-center gap-1 mt-0.5 px-1 ${isOwn ? "justify-end" : ""}`}>
          <span className="text-[10px] text-muted-foreground">{format(new Date(message.created_at), "HH:mm")}</span>
          {isOwn && (
            message.read_at ? <CheckCheck className="h-3 w-3 text-primary" /> : <Check className="h-3 w-3 text-muted-foreground" />
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;
