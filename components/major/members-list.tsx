'use client';

import { cn } from "@/lib/utils";
import { User, Phone, Mail, MapPin, ChevronLeft, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Member {
    id: string;
    name: string;
    role: string;
    email: string;
    phone: string;
    address: string;
}

const DUMMY_MEMBERS: Member[] = [
    { id: '1', name: 'Dr. Jean Dupont', role: 'Médecin Généraliste', email: 'jean.dupont@example.com', phone: '+261 34 00 000 01', address: 'Antananarivo' },
    { id: '2', name: 'Marie Rakoto', role: 'Infirmière Chef', email: 'marie.rakoto@example.com', phone: '+261 34 00 000 02', address: 'Fianarantsoa' },
    { id: '3', name: 'Alain Randria', role: 'Pharmacien', email: 'alain.randria@example.com', phone: '+261 34 00 000 03', address: 'Tamatave' },
    { id: '4', name: 'Sophie Volona', role: 'Sage-femme', email: 'sophie.volona@example.com', phone: '+261 34 00 000 04', address: 'Antsirabe' },
];

interface MembersListProps {
    onBack: () => void;
}

export function MembersList({ onBack }: MembersListProps) {
    return (
        <div className="flex-1 flex flex-col h-full bg-background overflow-hidden">
            <div className="h-16 border-b border-border flex items-center justify-between px-4 lg:px-8 bg-background/80 backdrop-blur-md z-10 sticky top-0 shadow-sm">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={onBack}>
                        <ChevronLeft size={20} />
                    </Button>
                    <h3 className="text-lg font-bold text-foreground">Membres de l'Équipe</h3>
                </div>

            </div>

            <div className="flex-1 overflow-y-auto p-4 lg:p-8">
                <div className="max-w-4xl mx-auto space-y-4">
                    {DUMMY_MEMBERS.map((member) => (
                        <div key={member.id} className="p-6 bg-card border border-border rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                                    <User size={24} />
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-xl font-bold text-foreground">{member.name}</h4>
                                    <p className="text-sm text-accent font-medium mb-4">{member.role}</p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Mail size={16} className="text-accent" />
                                            {member.email}
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Phone size={16} className="text-accent" />
                                            {member.phone}
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground md:col-span-2">
                                            <MapPin size={16} className="text-accent" />
                                            {member.address}
                                        </div>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm" onClick={() => alert(`Détails de ${member.name}`)}>
                                    Voir Détails
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
