'use client';

import { cn } from "@/lib/utils";
import { UserPlus, Check, X, Bell, ChevronLeft, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface PendingApproval {
    id: string;
    name: string;
    role: string;
    requestedAt: string;
    email: string;
}

const INITIAL_PENDING: PendingApproval[] = [
    { id: 'p1', name: 'Alice Morel', role: 'Infirmière', requestedAt: 'Il y a 2 heures', email: 'alice.morel@example.com' },
    { id: 'p2', name: 'Bob Durand', role: 'Infirmier', requestedAt: 'Hier, 18:30', email: 'bob.durand@example.com' },
];

interface NotificationsViewProps {
    onBack: () => void;
}

export function NotificationsView({ onBack }: NotificationsViewProps) {
    const [pending, setPending] = useState<PendingApproval[]>(INITIAL_PENDING);

    const handleApprove = (id: string) => {
        alert("Utilisateur approuvé avec succès !");
        setPending(prev => prev.filter(p => p.id !== id));
    };

    const handleReject = (id: string) => {
        if (confirm("Êtes-vous sûr de vouloir rejeter cette demande ?")) {
            setPending(prev => prev.filter(p => p.id !== id));
        }
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-background overflow-hidden">
            <div className="h-16 border-b border-border flex items-center justify-between px-4 lg:px-8 bg-background/80 backdrop-blur-md z-10 sticky top-0 shadow-sm">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={onBack}>
                        <ChevronLeft size={20} />
                    </Button>
                    <div className="flex items-center gap-2">
                        <Bell size={20} className="text-accent" />
                        <h3 className="text-lg font-bold text-foreground">Notifications & Approbations</h3>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 lg:p-8">
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Demandes en attente ({pending.length})</h4>
                    </div>

                    {pending.length === 0 ? (
                        <div className="text-center py-20 bg-muted/20 rounded-3xl border border-dashed border-border">
                            <Bell size={48} className="mx-auto text-muted-foreground/30 mb-4" />
                            <p className="text-muted-foreground">Aucune notification en attente.</p>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {pending.map((request) => (
                                <div key={request.id} className="p-5 bg-card border border-border rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-accent/30 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                                            <UserPlus size={24} />
                                        </div>
                                        <div>
                                            <h5 className="font-bold text-foreground">{request.name}</h5>
                                            <p className="text-xs text-muted-foreground mb-1">{request.email}</p>
                                            <div className="flex items-center gap-2 text-[10px] text-accent font-medium uppercase tracking-tighter">
                                                <span>{request.role}</span>
                                                <span className="w-1 h-1 rounded-full bg-accent/30" />
                                                <div className="flex items-center gap-1 text-muted-foreground">
                                                    <Clock size={10} />
                                                    {request.requestedAt}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 w-full sm:w-auto">
                                        <Button
                                            onClick={() => handleApprove(request.id)}
                                            size="sm"
                                            className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white gap-2"
                                        >
                                            <Check size={16} />
                                            Approuver
                                        </Button>
                                        <Button
                                            onClick={() => handleReject(request.id)}
                                            size="sm"
                                            variant="ghost"
                                            className="flex-1 sm:flex-none text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-2"
                                        >
                                            <X size={16} />
                                            Rejeter
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
