'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, ChevronLeft, Send } from 'lucide-react';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [localite, setLocalite] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, localite })
            });

            if (response.ok) {
                alert('Email envoyé ! Vérifiez votre boîte de réception.');
                router.push('/login');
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
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-card p-4">
            <Card className="w-full max-w-md border-accent/20">
                <CardHeader className="space-y-2">
                    <div className="flex items-center justify-between mb-2">
                        <Link href="/login" className="text-muted-foreground hover:text-accent transition-colors flex items-center gap-1 text-sm">
                            <ChevronLeft size={16} />
                            Retour
                        </Link>
                    </div>
                    <CardTitle className="text-2xl text-center">Mot de passe oublié</CardTitle>
                    <CardDescription className="text-center">
                        Entrez vos informations pour réinitialiser votre mot de passe
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="flex items-center gap-2 p-3 rounded bg-red-500/10 text-red-500">
                                <AlertCircle size={16} />
                                <span className="text-sm">{error}</span>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Email</label>
                            <Input
                                type="email"
                                placeholder="votre@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                                className="bg-card border-border"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Localité</label>
                            <Input
                                type="text"
                                placeholder="Ex: Analamanga"
                                value={localite}
                                onChange={(e) => setLocalite(e.target.value)}
                                required
                                disabled={loading}
                                className="bg-card border-border"
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground gap-2 transition-all active:scale-[0.98]"
                        >
                            {loading ? (
                                'Envoi en cours...'
                            ) : (
                                <>
                                    <Send size={18} />
                                    Réinitialiser le mot de passe
                                </>
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm text-muted-foreground">
                        S'il s'agit d'une erreur, vous pouvez{' '}
                        <Link href="/login" className="text-accent hover:underline">
                            retourner à la connexion
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
