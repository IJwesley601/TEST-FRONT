import { cn } from "@/lib/utils";
import { MessageBubble } from "./message-bubble";
import { ChevronLeft, Info, Bell, Search, MoreVertical, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef, useEffect, useState } from "react";

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}

interface ChatWindowProps {
    title: string;
    messages: Message[];
    onBack: () => void;
    onSendMessage?: (content: string) => void;
    isReadOnly?: boolean;
}

export function ChatWindow({ title, messages, onBack, onSendMessage, isReadOnly = false }: ChatWindowProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [input, setInput] = useState("");

    // Auto-scroll to bottom of messages
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className="flex-1 flex flex-col h-full bg-background relative overflow-hidden">
            {/* Header Chat */}
            <div className="h-16 border-b border-border flex items-center justify-between px-4 lg:px-8 bg-background/80 backdrop-blur-md z-10 sticky top-0 shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                    <Button variant="ghost" size="icon" className="lg:hidden" onClick={onBack}>
                        <ChevronLeft size={20} />
                    </Button>
                    <div className="flex flex-col min-w-0">
                        <h3 className="text-sm font-bold truncate text-foreground">{title}</h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Analyse IA Active</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-accent"
                        onClick={() => alert("Recherche dans la conversation (Fonctionnalité à venir)")}
                    >
                        <Search size={18} />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-accent"
                        onClick={() => alert("Informations sur l'analyse IA v1.0 - Basé sur les rapports SAA.")}
                    >
                        <Info size={18} />
                    </Button>
                </div>
            </div>

            {/* Message List */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-2 scroll-smooth scrollbar-thin scrollbar-thumb-muted-foreground/10 hover:scrollbar-thumb-muted-foreground/20"
            >
                <div className="max-w-4xl mx-auto py-10">
                    {/* Welcome/Context Message (Optional) */}
                    <div className="mb-12 border-b border-dashed border-border pb-8 text-center text-muted-foreground">
                        <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-accent/20">
                            <Sparkles size={24} className="text-accent" />
                        </div>
                        <p className="text-xs italic leading-loose">
                            Cette conversation a été générée par l'IA d'analyse médicale pour le centre de santé.<br />
                            Les données sont basées sur les rapports de performance de l'année en cours.
                        </p>
                    </div>

                    {messages.map((msg) => (
                        <MessageBubble
                            key={msg.id}
                            role={msg.role}
                            content={msg.content}
                            timestamp={msg.timestamp}
                        />
                    ))}

                    {/* 
              // TODO: Appeler mon backend pour charger les messages de la conversation 
              // GET /api/chats/:id/messages
           */}
                </div>
            </div>

            {/* Footer / Input Area */}
            <div className="p-4 lg:p-6 bg-gradient-to-t from-background via-background to-transparent sticky bottom-0">
                <div className="max-w-3xl mx-auto">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (input.trim() && onSendMessage) {
                                onSendMessage(input);
                                setInput("");
                            }
                        }}
                        className="relative group"
                    >
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-accent/20 to-primary/20 rounded-2xl blur opacity-30 group-focus-within:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                        <div className="relative flex items-center bg-card border border-border rounded-2xl shadow-2xl p-2.5 pl-5 focus-within:ring-2 focus-within:ring-accent/20 transition-all">
                            {isReadOnly ? (
                                <span className="text-sm text-muted-foreground font-medium flex-1 italic select-none">
                                    L'historique est en mode consultation.
                                </span>
                            ) : (
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Posez une question à l'IA..."
                                    className="bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground flex-1"
                                />
                            )}
                            <Button
                                type="submit"
                                size="icon"
                                disabled={isReadOnly || !input.trim()}
                                className={cn(
                                    "rounded-xl transition-all",
                                    input.trim() ? "bg-accent opacity-100" : "opacity-50"
                                )}
                            >
                                <Send size={18} />
                            </Button>
                        </div>
                    </form>
                    <p className="text-[10px] text-center mt-3 text-muted-foreground font-medium uppercase tracking-widest opacity-70">
                        Propulsé par le système Expert MedAI &copy; 2026
                    </p>
                </div>
            </div>
        </div>
    );
}
