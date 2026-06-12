import { Layout } from "@/components/layout";
import { 
  useListOpenaiConversations, 
  useCreateOpenaiConversation, 
  useDeleteOpenaiConversation,
  getGetOpenaiConversationQueryKey,
  useGetOpenaiConversation,
  getListOpenaiConversationsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, Plus, Trash2, Send, TerminalSquare, Sparkles, Loader2, Info } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "wouter";

interface StreamMessage {
  role: string;
  content: string;
}

export default function ChatPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Queries
  const { data: conversations, isLoading: conversationsLoading } = useListOpenaiConversations();
  
  const { data: activeConversation, isLoading: chatLoading } = useGetOpenaiConversation(activeId!, {
    query: { enabled: !!activeId, queryKey: getGetOpenaiConversationQueryKey(activeId!) }
  });

  // Mutations
  const createMutation = useCreateOpenaiConversation({
    mutation: {
      onSuccess: (newConv) => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        setActiveId(newConv.id);
      }
    }
  });

  const deleteMutation = useDeleteOpenaiConversation({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        if (activeId) setActiveId(null);
      }
    }
  });

  // Auto-scroll
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeConversation?.messages, streamingContent]);

  const handleCreateNew = () => {
    createMutation.mutate({ data: { title: "New Conversation" } });
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    deleteMutation.mutate({ id });
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isStreaming) return;

    const userContent = inputValue.trim();
    setInputValue("");
    
    let currentConvId = activeId;
    
    // Auto-create conversation if none active
    if (!currentConvId) {
      try {
        const title = userContent.slice(0, 40) + (userContent.length > 40 ? "..." : "");
        const newConv = await createMutation.mutateAsync({ data: { title } });
        currentConvId = newConv.id;
        setActiveId(currentConvId);
      } catch (err) {
        console.error("Failed to create conversation", err);
        return;
      }
    }

    setIsStreaming(true);
    setStreamingContent("");

    // Optimistically update the UI with user message
    if (currentConvId) {
      queryClient.setQueryData(getGetOpenaiConversationQueryKey(currentConvId), (old: any) => {
        if (!old) return old;
        return {
          ...old,
          messages: [...(old.messages || []), { id: Date.now(), role: "user", content: userContent }]
        };
      });
    }

    try {
      const response = await fetch(`${import.meta.env.BASE_URL}/api/openai/conversations/${currentConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userContent }),
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.trim() === "" || !line.startsWith("{")) continue;
          try {
            const data = JSON.parse(line);
            if (data.done) break;
            if (data.content) {
              setStreamingContent((prev) => prev + data.content);
            }
          } catch (e) {
            // ignore JSON parse errors for incomplete chunks
          }
        }
      }

      // After streaming is complete, invalidate the conversation to get the final saved messages
      queryClient.invalidateQueries({ queryKey: getGetOpenaiConversationQueryKey(currentConvId!) });

    } catch (error) {
      console.error("Streaming error:", error);
    } finally {
      setIsStreaming(false);
      setStreamingContent("");
    }
  };

  return (
    <Layout>
      <div className="flex-1 flex overflow-hidden max-h-[calc(100vh-4rem)]">
        {/* Sidebar */}
        <div className="w-80 border-r border-white/10 bg-sidebar/50 backdrop-blur-xl flex flex-col shrink-0">
          <div className="p-4 border-b border-white/5">
            <Button 
              onClick={handleCreateNew} 
              className="w-full gap-2 rounded-xl h-12 shadow-lg shadow-primary/10"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              New Chat
            </Button>
          </div>
          
          <ScrollArea className="flex-1 p-3">
            {conversationsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full bg-white/5 rounded-xl" />)}
              </div>
            ) : conversations?.length === 0 ? (
              <div className="text-center p-6 text-sm text-muted-foreground flex flex-col items-center">
                <MessageSquare className="w-8 h-8 mb-2 opacity-20" />
                <p>No conversations yet</p>
              </div>
            ) : (
              <div className="space-y-1">
                {conversations?.map((conv) => (
                  <div 
                    key={conv.id}
                    onClick={() => setActiveId(conv.id)}
                    className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                      activeId === conv.id 
                        ? "bg-primary/20 text-primary font-medium border border-primary/20" 
                        : "text-muted-foreground hover:bg-white/5 hover:text-white border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <MessageSquare className="w-4 h-4 shrink-0 opacity-50" />
                      <span className="truncate text-sm">{conv.title || "Untitled Conversation"}</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="opacity-0 group-hover:opacity-100 h-8 w-8 hover:bg-destructive/20 hover:text-destructive transition-all"
                      onClick={(e) => handleDelete(e, conv.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-card/20 relative">
          {chatLoading && activeId ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
            </div>
          ) : !activeId && !activeConversation ? (
            <div className="flex-1 flex items-center justify-center p-8 text-center flex-col">
              <div className="w-20 h-20 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 shadow-2xl shadow-primary/20">
                <TerminalSquare className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-3xl font-bold mb-3 text-white">NexusAI</h2>
              <p className="text-muted-foreground max-w-md text-lg">
                I am a learning AI assistant. Start a new conversation to explore the AI universe, ask questions, or just chat.
              </p>
              <Button onClick={handleCreateNew} className="mt-8 rounded-xl px-8 h-12 text-base shadow-primary/20 shadow-lg">
                Initialize Connection
              </Button>
            </div>
          ) : (
            <>
              <ScrollArea className="flex-1 p-6">
                <div className="max-w-3xl mx-auto space-y-6 pb-20">
                  {/* AI Greeting for new/empty chats */}
                  {activeConversation?.messages?.length === 0 && (
                    <div className="flex gap-4 p-6 rounded-2xl bg-white/5 border border-white/10">
                      <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
                        <TerminalSquare className="w-5 h-5 text-primary" />
                      </div>
                      <div className="pt-2">
                        <p className="font-semibold text-primary mb-1">NexusAI</p>
                        <p className="text-white leading-relaxed">
                          Hello. I am NexusAI, cataloging the AI universe. How can I assist you today?
                        </p>
                      </div>
                    </div>
                  )}

                  {activeConversation?.messages?.map((msg, i) => (
                    <div 
                      key={msg.id || i} 
                      className={`flex gap-4 p-2 rounded-2xl ${msg.role === 'user' ? 'justify-end' : ''}`}
                    >
                      {msg.role !== 'user' && (
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                          <TerminalSquare className="w-5 h-5 text-primary" />
                        </div>
                      )}
                      
                      <div className={`max-w-[85%] rounded-2xl p-5 ${
                        msg.role === 'user' 
                          ? 'bg-secondary/20 border border-secondary/30 text-white rounded-tr-sm' 
                          : 'bg-white/5 border border-white/10 text-white/90 rounded-tl-sm'
                      }`}>
                        <div className="prose prose-invert max-w-none">
                          <p className="whitespace-pre-wrap leading-relaxed m-0 font-mono text-sm sm:font-sans sm:text-base">{msg.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {isStreaming && streamingContent && (
                    <div className="flex gap-4 p-2 rounded-2xl">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                        <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                      </div>
                      <div className="max-w-[85%] rounded-2xl p-5 bg-white/5 border border-primary/20 text-white/90 rounded-tl-sm shadow-[0_0_15px_rgba(0,240,255,0.1)]">
                        <div className="prose prose-invert max-w-none">
                          <p className="whitespace-pre-wrap leading-relaxed m-0 font-mono text-sm sm:font-sans sm:text-base">
                            {streamingContent}
                            <span className="inline-block w-2 h-4 bg-primary ml-1 animate-pulse" />
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Input Area */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background via-background/90 to-transparent pt-10">
                <div className="max-w-3xl mx-auto relative flex items-center group">
                  <Input 
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Message NexusAI..."
                    className="h-16 pl-6 pr-16 rounded-2xl bg-card/80 border-white/10 text-base focus-visible:ring-primary/30 focus-visible:border-primary/50 shadow-2xl backdrop-blur-xl"
                    disabled={isStreaming}
                  />
                  <Button 
                    size="icon" 
                    className="absolute right-3 h-10 w-10 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 disabled:opacity-50"
                    onClick={handleSend}
                    disabled={!inputValue.trim() || isStreaming}
                  >
                    {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 ml-0.5" />}
                  </Button>
                </div>
                <p className="text-center text-xs text-muted-foreground mt-3 flex items-center justify-center gap-1">
                  <Info className="w-3 h-3" /> NexusAI learns from conversations. Do not share sensitive information.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
