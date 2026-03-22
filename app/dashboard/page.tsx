'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, LogOut, Plus, Settings } from 'lucide-react';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role?.toLowerCase() === 'major') {
      router.push('/major');
    }
  }, [user, router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold text-accent mb-2">Tableau de Bord</h1>
            <p className="text-muted-foreground">Bienvenue, {user.nom_complet}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="ghost"
              className="text-muted-foreground hover:text-accent"
            >
              <Link href="/dashboard/settings">
                <Settings size={20} className="mr-2" />
                Paramètres
              </Link>
            </Button>
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="text-muted-foreground hover:text-destructive"
            >
              <LogOut size={20} className="mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="border-accent/20 hover:border-accent/40 transition-all">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus size={24} className="text-accent" />
                Nouveau Rapport
              </CardTitle>
              <CardDescription>Soumettre un nouveau rapport hospitalier</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/soumettre-rapport">
                <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                  Créer Rapport
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-accent/20 hover:border-accent/40 transition-all">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText size={24} className="text-accent" />
                Mes Rapports
              </CardTitle>
              <CardDescription>Voir l'historique de vos rapports soumis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                Aucun rapport soumis pour le moment
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="border-accent/20">
          <CardHeader>
            <CardTitle>Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-foreground">
              Le Système d'Archivage Agrégé (SAA) vous permet de soumettre des rapports
              de gestion hospitalière. Chaque rapport contient:
            </p>
            <ul className="list-disc list-inside space-y-2 text-foreground">
              <li>Données démographiques (âge, état civil, éducation)</li>
              <li>Motifs de consultation et gestion des soins</li>
              <li>Indicateurs de performance (PAPF, HGIE, taux de référence)</li>
              <li>Données de validation des services</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
