'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Mail, MapPin, Save, ChevronLeft, AlertCircle, CheckCircle2 } from 'lucide-react';

interface SettingsViewProps {
    onBack?: () => void;
}

export function SettingsView({ onBack }: SettingsViewProps) {
    const { user, updateUser } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        nom_complet: user?.nom_complet || '',
        email: user?.email || '',
        localite: user?.localite || '',
    });
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            if (!user?.id) return;
            setFetching(true);
            try {
                const response = await fetch(`/api/auth/profile?id=${user.id}&role=${user.role || 'infirmier'}`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    },
                });
                if (response.ok) {
                    const data = await response.json();
                    console.log('[SettingsView] Profile data received:', data);
                    console.log('[SettingsView] Available keys:', Object.keys(data));

                    const updatedData = {
                        nom_complet: data.nom_complet || data.fullName || data.name || data.nomComplet || user.nom_complet || '',
                        email: data.email || data.Email || data.e_mail || user.email || '',
                        localite: data.localite || data.Localite || data.localité || data.Localité || data.province || user.localite || '',
                    };

                    setFormData(updatedData);
                    updateUser(updatedData);
                } else {
                    console.error('[SettingsView] Failed to fetch profile:', response.status);
                }
            } catch (err) {
                console.error('[SettingsView] Error fetching profile:', err);
            } finally {
                setFetching(false);
            }
        };

        fetchProfile();
    }, [user?.id, user?.nom_complet, user?.email, user?.localite, user?.role]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await fetch('/api/auth/profile', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                setSuccess('Profil mis à jour avec succès !');
                updateUser(formData);
                setIsEditing(false);
            } else {
                const data = await response.json();
                setError(data.error || 'Une erreur est survenue.');
            }
        } catch (err) {
            setError('Erreur de connexion au serveur.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-background overflow-hidden font-sans">
            <div className="h-16 border-b border-border flex items-center justify-between px-4 lg:px-8 bg-background/80 backdrop-blur-md z-10 sticky top-0 shadow-sm">
                <div className="flex items-center gap-3">
                    {onBack && (
                        <Button variant="ghost" size="icon" onClick={onBack}>
                            <ChevronLeft size={20} />
                        </Button>
                    )}
                    <h3 className="text-lg font-bold text-foreground">Paramètres du Compte</h3>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 lg:p-8">
                <div className="max-w-2xl mx-auto space-y-8 relative">
                    {fetching && (
                        <div className="absolute top-0 right-0 flex items-center gap-2 text-[10px] text-muted-foreground animate-pulse">
                            <div className="w-2 h-2 border border-accent/20 border-t-accent rounded-full animate-spin" />
                            Actualisation...
                        </div>
                    )}

                    <div className="space-y-2">
                        <h2 className="text-2xl font-serif font-bold text-accent">Vos Informations</h2>
                        <p className="text-muted-foreground text-sm">Consultez et gérez vos détails personnels.</p>
                    </div>

                    <Card className="border-accent/10 shadow-lg overflow-hidden">
                        <CardHeader className="bg-accent/5 border-b border-accent/10">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <User size={18} className="text-accent" />
                                    Profil Utilisateur
                                </CardTitle>
                                {!isEditing && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setIsEditing(true)}
                                        className="border-accent/20 text-accent hover:bg-accent/5"
                                    >
                                        Modifier
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="p-6">
                            {isEditing ? (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {error && (
                                        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 animate-in fade-in slide-in-from-top-1">
                                            <AlertCircle size={18} />
                                            <span className="text-sm font-medium">{error}</span>
                                        </div>
                                    )}

                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-foreground flex items-center gap-2">
                                                <User size={14} className="text-muted-foreground" /> Nom complet
                                            </label>
                                            <Input
                                                value={formData.nom_complet}
                                                onChange={(e) => setFormData({ ...formData, nom_complet: e.target.value })}
                                                placeholder="Votre nom"
                                                className="bg-accent/5 border-accent/20 focus:border-accent transition-all h-11"
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-foreground flex items-center gap-2">
                                                <Mail size={14} className="text-muted-foreground" /> Email
                                            </label>
                                            <Input
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                placeholder="votre@email.com"
                                                className="bg-accent/5 border-accent/20 focus:border-accent transition-all h-11"
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-foreground flex items-center gap-2">
                                                <MapPin size={14} className="text-muted-foreground" /> Localité
                                            </label>
                                            <Input
                                                value={formData.localite}
                                                onChange={(e) => setFormData({ ...formData, localite: e.target.value })}
                                                placeholder="Votre ville"
                                                className="bg-accent/5 border-accent/20 focus:border-accent transition-all h-11"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-4 flex justify-end gap-3">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => setIsEditing(false)}
                                            className="text-muted-foreground"
                                        >
                                            Annuler
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={loading}
                                            className="bg-accent hover:bg-accent/90 text-white min-w-[150px] gap-2 shadow-lg shadow-accent/20 transition-all active:scale-95"
                                        >
                                            {loading ? 'Enregistrement...' : 'Enregistrer'}
                                        </Button>
                                    </div>
                                </form>
                            ) : (
                                <div className="space-y-6">
                                    {success && (
                                        <div className="flex items-center gap-2 p-3 rounded-xl bg-green-500/10 text-green-500 border border-green-500/20 animate-in fade-in slide-in-from-top-1">
                                            <CheckCircle2 size={18} />
                                            <span className="text-sm font-medium">{success}</span>
                                        </div>
                                    )}

                                    <div className="grid gap-6">
                                        <div className="flex items-center gap-4 p-4 rounded-2xl bg-accent/5 border border-accent/10">
                                            <div className="w-12 h-12 rounded-full bg-accent text-white flex items-center justify-center font-bold text-xl">
                                                {formData.nom_complet.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Nom complet</p>
                                                <p className="text-lg font-serif font-bold text-foreground">{formData.nom_complet}</p>
                                            </div>
                                        </div>

                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div className="p-4 rounded-2xl bg-card border border-border">
                                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest mb-1 flex items-center gap-2">
                                                    <Mail size={12} /> Email
                                                </p>
                                                <p className="text-sm font-medium text-foreground">{formData.email}</p>
                                            </div>
                                            <div className="p-4 rounded-2xl bg-card border border-border">
                                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest mb-1 flex items-center gap-2">
                                                    <MapPin size={12} /> Localité
                                                </p>
                                                <p className="text-sm font-medium text-foreground">{formData.localite}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border-red-500/10 shadow-md">
                        <CardHeader>
                            <CardTitle className="text-lg text-red-600">Sécurité</CardTitle>
                            <CardDescription>Gérez la sécurité de votre compte.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="border-red-500/20 text-red-600 hover:bg-red-500/10">
                                Modifier le mot de passe
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
