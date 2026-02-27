import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type ConversationType = "patient_doctor" | "patient_hospital" | "admin_super" | "ai_assistant";

export interface Conversation {
  id: string;
  type: ConversationType;
  title: string | null;
  created_at: string;
  updated_at: string;
  participants?: { user_id: string; profile?: { full_name: string; avatar_url: string | null } }[];
  last_message?: Message | null;
  unread_count?: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  message_type: string;
  file_url: string | null;
  file_name: string | null;
  read_at: string | null;
  created_at: string;
  sender_profile?: { full_name: string; avatar_url: string | null };
}

export function useConversations() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["conversations", user?.id],
    enabled: !!user,
    queryFn: async () => {
      // Get conversations the user participates in
      const { data: participantRows, error: pErr } = await supabase
        .from("conversation_participants")
        .select("conversation_id")
        .eq("user_id", user!.id);
      if (pErr) throw pErr;
      if (!participantRows?.length) return [];

      const convIds = participantRows.map((p) => p.conversation_id);

      const { data: convs, error: cErr } = await supabase
        .from("conversations")
        .select("*")
        .in("id", convIds)
        .order("updated_at", { ascending: false });
      if (cErr) throw cErr;

      // Get participants + profiles for each conversation
      const { data: allParticipants } = await supabase
        .from("conversation_participants")
        .select("conversation_id, user_id")
        .in("conversation_id", convIds);

      const participantUserIds = [...new Set(allParticipants?.map((p) => p.user_id) || [])];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", participantUserIds);

      const profileMap = new Map(profiles?.map((p) => [p.user_id, p]) || []);

      // Get last message for each conversation
      const results: Conversation[] = [];
      for (const conv of convs || []) {
        const { data: lastMsg } = await supabase
          .from("messages")
          .select("*")
          .eq("conversation_id", conv.id)
          .order("created_at", { ascending: false })
          .limit(1);

        const { count } = await supabase
          .from("messages")
          .select("*", { count: "exact", head: true })
          .eq("conversation_id", conv.id)
          .neq("sender_id", user!.id)
          .is("read_at", null);

        const convParticipants = allParticipants
          ?.filter((p) => p.conversation_id === conv.id)
          .map((p) => ({ user_id: p.user_id, profile: profileMap.get(p.user_id) }));

        results.push({
          ...conv,
          type: conv.type as ConversationType,
          participants: convParticipants,
          last_message: lastMsg?.[0] || null,
          unread_count: count || 0,
        });
      }

      return results;
    },
  });

  return { ...query, conversations: query.data || [] };
}

export function useMessages(conversationId: string | null) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["messages", conversationId],
    enabled: !!conversationId && !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId!)
        .order("created_at", { ascending: true });
      if (error) throw error;

      // Fetch sender profiles
      const senderIds = [...new Set(data?.map((m) => m.sender_id) || [])];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", senderIds);

      const profileMap = new Map(profiles?.map((p) => [p.user_id, p]) || []);

      return (data || []).map((m) => ({
        ...m,
        sender_profile: profileMap.get(m.sender_id),
      })) as Message[];
    },
  });

  // Realtime subscription for new messages
  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
          queryClient.invalidateQueries({ queryKey: ["conversations"] });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [conversationId, queryClient]);

  // Mark messages as read
  useEffect(() => {
    if (!conversationId || !user) return;
    supabase
      .from("messages")
      .update({ read_at: new Date().toISOString() })
      .eq("conversation_id", conversationId)
      .neq("sender_id", user.id)
      .is("read_at", null)
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
      });
  }, [conversationId, user, queryClient]);

  return { ...query, messages: query.data || [] };
}

export function useSendMessage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      conversationId,
      content,
      messageType = "text",
      fileUrl,
      fileName,
    }: {
      conversationId: string;
      content: string;
      messageType?: string;
      fileUrl?: string;
      fileName?: string;
    }) => {
      const { data, error } = await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_id: user!.id,
        content,
        message_type: messageType,
        file_url: fileUrl || null,
        file_name: fileName || null,
      }).select().single();
      if (error) throw error;

      // Touch conversation updated_at
      await supabase.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId);

      return data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["messages", vars.conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useCreateConversation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      type,
      title,
      participantIds,
    }: {
      type: ConversationType;
      title?: string;
      participantIds: string[];
    }) => {
      const { data: conv, error: cErr } = await supabase
        .from("conversations")
        .insert({ type, title })
        .select()
        .single();
      if (cErr) throw cErr;

      const allIds = [...new Set([user!.id, ...participantIds])];
      const { error: pErr } = await supabase.from("conversation_participants").insert(
        allIds.map((uid) => ({ conversation_id: conv.id, user_id: uid }))
      );
      if (pErr) throw pErr;

      return conv;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useUploadChatFile() {
  return useMutation({
    mutationFn: async (file: File) => {
      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("chat-attachments").upload(path, file);
      if (error) throw error;
      const { data: urlData } = supabase.storage.from("chat-attachments").getPublicUrl(path);
      return { url: urlData.publicUrl, name: file.name };
    },
  });
}
