'use client';

import { cn } from "@/lib/utils";
import { Search, MessageSquare, Plus, Clock, ChevronRight, LogOut, Users, Bell, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

interface Conversation {
    id: string;
    title: string;
    date: string;
    preview: string;
}

interface SidebarProps {
    conversations: Conversation[];
    selectedId: string;
    onSelect: (id: string) => void;
    onNewChat?: () => void;
    onLogout?: () => void;
    onShowMembers?: () => void;
    onShowNotifications?: () => void;
    onShowSettings?: () => void;
    isOpen: boolean;
    onClose?: () => void;
}

export function Sidebar({
    conversations,
    selectedId,
    onSelect,
    onNewChat,
    onLogout,
    onShowMembers,
    onShowNotifications,
    onShowSettings,
    isOpen,
    onClose
}: SidebarProps) {
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState("");

    const filteredConversations = conversations.filter(conv =>
        conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.preview.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const initials = user?.nom_complet
        ?.split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2) || 'MA';

    return (
        <div className={cn(
            "fixed inset-y-0 left-0 z-50 w-80 bg-card border-r border-border transition-transform duration-300 lg:relative lg:translate-x-0 flex flex-col shadow-xl lg:shadow-none",
            isOpen ? "translate-x-0" : "-translate-x-full"
        )}>
            {/* Header Sidebar */}
            <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-xl font-serif font-bold text-accent">Historique IA</h2>
                <Button variant="ghost" size="icon" className="lg:hidden" onClick={onClose}>
                    <ChevronRight size={20} className="rotate-180" />
                </Button>
            </div>

            {/* New Chat Button */}
            <div className="p-4 space-y-2">
                <Button
                    onClick={onNewChat}
                    className="w-full bg-accent hover:bg-accent/90 text-white flex gap-2 justify-center items-center shadow-lg transform active:scale-95 transition-all"
                >
                    <Plus size={18} />
                    Nouvelle Analyse
                </Button>

                <Button
                    variant="outline"
                    onClick={onShowMembers}
                    className="w-full border-accent/20 hover:bg-accent/5 text-accent flex gap-2 justify-center items-center transition-all"
                >
                    <Users size={18} />
                    Voir les Membres
                </Button>

                <Button
                    variant="outline"
                    className="w-full border-accent/20 hover:bg-accent/5 text-accent flex gap-2 justify-center items-center transition-all relative"
                    onClick={onShowNotifications}
                >
                    <Bell size={18} />
                    Notifications
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-card" />
                </Button>
            </div>

            {/* Search Bar */}
            <div className="px-4 pb-4">
                <div className="relative group">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-accent transition-colors" />
                    <Input
                        placeholder="Rechercher..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-muted/50 border-transparent focus:bg-background focus:ring-1 focus:ring-accent/30 transition-all"
                    />
                </div>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/10 hover:scrollbar-thumb-muted-foreground/20">
                <div className="px-3 pb-8 space-y-1">
                    {filteredConversations.map((chat) => (
                        <button
                            key={chat.id}
                            onClick={() => {
                                onSelect(chat.id);
                                if (onClose) onClose();
                            }}
                            className={cn(
                                "w-full text-left p-3 rounded-xl transition-all flex flex-col gap-1 group relative overflow-hidden",
                                selectedId === chat.id
                                    ? "bg-accent/10 border border-accent/20"
                                    : "hover:bg-muted/70 border border-transparent"
                            )}
                        >
                            {selectedId === chat.id && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-accent rounded-r-full" />
                            )}

                            <div className="flex justify-between items-start gap-2">
                                <span className={cn(
                                    "text-sm font-semibold truncate flex-1",
                                    selectedId === chat.id ? "text-accent" : "text-foreground group-hover:text-accent transition-colors"
                                )}>
                                    {chat.title}
                                </span>
                                <span className="text-[10px] text-muted-foreground flex items-center gap-1 whitespace-nowrap mt-1">
                                    <Clock size={10} />
                                    {chat.date}
                                </span>
                            </div>

                            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                {chat.preview}
                            </p>
                        </button>
                    ))}

                    {/* Load more placeholder */}
                    <div className="pt-4 text-center">
                        <p className="text-[10px] text-muted-foreground italic">Connecté à l'historique sécurisé</p>
                    </div>
                </div>
            </div>

            {/* Bottom Profile */}
            <div className="p-4 border-t border-border bg-muted/20">
                <div className="flex items-center justify-between gap-3 px-2">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/10 flex items-center justify-center text-accent font-bold text-xs">
                            {initials}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold truncate text-foreground">{user?.nom_complet || 'Utilisateur'}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{user?.role || 'Membre'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onShowSettings}
                            className="text-muted-foreground hover:text-accent transition-colors"
                        >
                            <Settings size={18} />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onLogout}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                            <LogOut size={18} />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
